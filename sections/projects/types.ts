export type ProjectRole = 'admin' | 'usuario' | 'viewer'

export type InviteStatus = 'idle' | 'loading' | 'success' | 'error'

export interface User {
  id: string
  name: string
  email: string
  avatarUrl: string | null
}

export interface ProjectMember extends User {
  role: ProjectRole
}

export interface Project {
  id: string
  name: string
  description: string
  currentUserRole: ProjectRole
  opportunityCount: number
  lastActivityAt: string
  members: ProjectMember[]
}

export interface InviteState {
  email: string
  role: ProjectRole
  status: InviteStatus
}

export interface ProjectsProps {
  currentUser: User
  projects: Project[]
  roleOptions: ProjectRole[]
  inviteState: InviteState

  /** Navigate to the OST Tree of the selected project */
  onSelectProject: (projectId: string) => void

  /** Create a new project with name and optional description */
  onCreateProject: (data: { name: string; description: string }) => void

  /** Invite a new member to a project by email and role (admin only) */
  onInviteMember: (projectId: string, email: string, role: ProjectRole) => void

  /** Change the role of an existing member (admin only) */
  onChangeMemberRole: (projectId: string, memberId: string, role: ProjectRole) => void

  /** Remove a member from a project (admin only) */
  onRemoveMember: (projectId: string, memberId: string) => void
}
