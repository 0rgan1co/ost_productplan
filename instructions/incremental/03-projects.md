# Milestone 2: Projects Section

## Goal

Implement the Projects listing page: project cards grid, inline creation, member management drawer, and role-based access control.

**Prerequisite**: Milestone 1 (shell + auth) complete.

---

## Step 1: Copy components

Copy from `sections/projects/components/` into `src/sections/projects/components/`:
- `ProjectList.tsx`
- `ProjectCard.tsx`
- `MembersDrawer.tsx`
- `index.ts`

---

## Step 2: Database schema

Run in Supabase SQL editor:

```sql
-- Projects
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Project members with roles
create table if not exists project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'usuario', 'viewer')) default 'usuario',
  joined_at timestamptz default now(),
  unique(project_id, user_id)
);

-- Profiles (populated from auth.users metadata on login)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  updated_at timestamptz default now()
);

-- Auto-create profile on user signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    avatar_url = excluded.avatar_url,
    updated_at = now();
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert or update on auth.users
  for each row execute procedure handle_new_user();
```

### RLS Policies

```sql
-- Enable RLS
alter table projects enable row level security;
alter table project_members enable row level security;
alter table profiles enable row level security;

-- Projects: visible to members only
create policy "Members can view their projects" on projects
  for select using (
    exists (
      select 1 from project_members
      where project_id = projects.id and user_id = auth.uid()
    )
  );

create policy "Authenticated users can create projects" on projects
  for insert with check (auth.uid() is not null);

create policy "Admins can update projects" on projects
  for update using (
    exists (
      select 1 from project_members
      where project_id = projects.id and user_id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can delete projects" on projects
  for delete using (
    exists (
      select 1 from project_members
      where project_id = projects.id and user_id = auth.uid() and role = 'admin'
    )
  );

-- Members: members can see other members of their projects
create policy "Members can view project members" on project_members
  for select using (
    exists (
      select 1 from project_members pm2
      where pm2.project_id = project_members.project_id and pm2.user_id = auth.uid()
    )
  );

create policy "Admins can manage members" on project_members
  for all using (
    exists (
      select 1 from project_members pm2
      where pm2.project_id = project_members.project_id and pm2.user_id = auth.uid() and pm2.role = 'admin'
    )
  );

create policy "Users can insert themselves" on project_members
  for insert with check (user_id = auth.uid());

-- Profiles: readable by authenticated users
create policy "Profiles visible to authenticated users" on profiles
  for select using (auth.uid() is not null);
```

---

## Step 3: Data hook

`src/hooks/use-projects.ts`:

```typescript
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Project, ProjectMember } from '../sections/projects/components'

export function useProjects(currentUserId: string) {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  async function fetchProjects() {
    // 1. Get all project_ids user belongs to
    const { data: memberships } = await supabase
      .from('project_members')
      .select('project_id, role, joined_at')
      .eq('user_id', currentUserId)

    if (!memberships?.length) { setProjects([]); setLoading(false); return }

    const projectIds = memberships.map(m => m.project_id)

    // 2. Fetch projects
    const { data: projectsData } = await supabase
      .from('projects')
      .select('*')
      .in('id', projectIds)
      .order('created_at', { ascending: false })

    // 3. Fetch all members for these projects (with profiles)
    const { data: allMembers } = await supabase
      .from('project_members')
      .select('*, profiles(id, full_name, avatar_url, email)')
      .in('project_id', projectIds)

    // 4. Count opportunities per project
    const { data: oppCounts } = await supabase
      .from('opportunities')
      .select('project_id')
      .in('project_id', projectIds)

    // 5. Assemble
    const assembled = (projectsData ?? []).map(p => {
      const myMembership = memberships.find(m => m.project_id === p.id)
      const members = (allMembers ?? [])
        .filter(m => m.project_id === p.id)
        .map(m => ({
          id: m.profiles?.id ?? m.user_id,
          name: m.profiles?.full_name ?? m.profiles?.email ?? 'Unknown',
          avatarUrl: m.profiles?.avatar_url,
          role: m.role,
        }))
      const opportunityCount = (oppCounts ?? []).filter(o => o.project_id === p.id).length

      return {
        id: p.id,
        name: p.name,
        description: p.description ?? '',
        myRole: myMembership?.role ?? 'viewer',
        members,
        opportunityCount,
        updatedAt: p.updated_at,
      }
    })

    setProjects(assembled)
    setLoading(false)
  }

  useEffect(() => { fetchProjects() }, [currentUserId])

  async function createProject(name: string, description: string) {
    const { data: project } = await supabase
      .from('projects')
      .insert({ name, description })
      .select()
      .single()

    if (project) {
      await supabase.from('project_members').insert({
        project_id: project.id,
        user_id: currentUserId,
        role: 'admin',
      })
      await fetchProjects()
    }
  }

  async function inviteMember(projectId: string, email: string, role: 'admin' | 'usuario' | 'viewer') {
    // Find user by email via profiles table
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', email)
      .single()

    if (!profile) throw new Error('Usuario no encontrado. Debe tener cuenta en la app.')

    await supabase.from('project_members').insert({
      project_id: projectId,
      user_id: profile.id,
      role,
    })
    await fetchProjects()
  }

  async function updateMemberRole(memberId: string, role: 'admin' | 'usuario' | 'viewer') {
    await supabase.from('project_members').update({ role }).eq('id', memberId)
    await fetchProjects()
  }

  async function removeMember(memberId: string) {
    await supabase.from('project_members').delete().eq('id', memberId)
    await fetchProjects()
  }

  return { projects, loading, createProject, inviteMember, updateMemberRole, removeMember, refetch: fetchProjects }
}
```

---

## Step 4: Page

`src/pages/ProjectsPage.tsx`:

```typescript
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useProjects } from '../hooks/use-projects'
import { ShellWrapper } from '../components/ShellWrapper'
import { ProjectList } from '../sections/projects/components'

export function ProjectsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [membersProjectId, setMembersProjectId] = useState<string | null>(null)

  const {
    projects, loading, createProject, inviteMember, updateMemberRole, removeMember
  } = useProjects(user!.id)

  if (loading) return <ShellWrapper><div className="p-8 text-slate-400 text-sm">Cargando...</div></ShellWrapper>

  const membersProject = projects.find(p => p.id === membersProjectId) ?? null

  return (
    <ShellWrapper>
      <ProjectList
        projects={projects}
        currentUserId={user!.id}
        membersProject={membersProject}
        onCreateProject={createProject}
        onSelectProject={(id) => navigate(`/ost-tree?projectId=${id}`)}
        onOpenMembers={(id) => setMembersProjectId(id)}
        onCloseMembers={() => setMembersProjectId(null)}
        onInviteMember={inviteMember}
        onUpdateMemberRole={updateMemberRole}
        onRemoveMember={removeMember}
      />
    </ShellWrapper>
  )
}
```

---

## Step 5: Project context (shared state)

Many sections need the current project. Create a lightweight context:

`src/contexts/ProjectContext.tsx`:
```typescript
import { createContext, useContext, useState } from 'react'
import type { Project } from '../sections/projects/components'

const ProjectContext = createContext<{
  currentProject: Project | null
  setCurrentProject: (p: Project | null) => void
}>({ currentProject: null, setCurrentProject: () => {} })

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [currentProject, setCurrentProject] = useState<Project | null>(null)
  return (
    <ProjectContext.Provider value={{ currentProject, setCurrentProject }}>
      {children}
    </ProjectContext.Provider>
  )
}

export const useProject = () => useContext(ProjectContext)
```

In `ProjectsPage`, call `setCurrentProject(project)` when navigating to OST Tree.

---

## Acceptance criteria

Use `sections/projects/tests.md` as the full checklist. Key items:

- [ ] Projects grid: 1 col mobile, 2 col sm, 3 col lg
- [ ] Empty state shows GitBranch icon + "Crear proyecto" CTA
- [ ] Inline creation card appears in grid with name + description fields
- [ ] Project card shows name, description, role badge, opportunity count, member avatars, timestamp
- [ ] Role badge: admin=red, usuario=slate, viewer=slate-muted
- [ ] Card left border color matches user's role
- [ ] Clicking card navigates to OST Tree
- [ ] Clicking member avatars opens MembersDrawer
- [ ] Admin can invite, change role, remove members
- [ ] Non-admin sees read-only member list
- [ ] Creating project auto-assigns current user as admin
