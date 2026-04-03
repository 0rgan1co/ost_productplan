# Milestone 1: Application Shell

## Goal

Set up the Vite + React + TypeScript project, configure Tailwind v4, wire up routing, implement Google OAuth via Supabase Auth, and render the persistent sidebar/shell that wraps all pages.

---

## Step 1: Project scaffold

```bash
npm create vite@latest ost-app -- --template react-ts
cd ost-app
npm install tailwindcss @tailwindcss/vite lucide-react motion @supabase/supabase-js react-router-dom
```

## Step 2: Tailwind v4 config

`vite.config.ts`:
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({ plugins: [react(), tailwindcss()] })
```

`src/index.css`:
```css
@import "tailwindcss";

@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,opsz,wght@0,6..12,400;0,6..12,500;0,6..12,600;0,6..12,700;1,6..12,400&family=IBM+Plex+Mono:wght@400;500&display=swap');

@theme {
  --font-sans: 'Nunito Sans', sans-serif;
  --font-mono: 'IBM Plex Mono', monospace;
}

html {
  font-family: 'Nunito Sans', sans-serif;
}
```

`src/main.tsx`:
```typescript
import './index.css'
```

## Step 3: Supabase client

`src/lib/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string
)
```

`.env.local`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Step 4: Auth context

`src/contexts/AuthContext.tsx`:
```typescript
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { User } from '@supabase/supabase-js'

const AuthContext = createContext<{ user: User | null; loading: boolean }>({
  user: null, loading: true
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
```

## Step 5: Shell components

Copy the following files from `shell/components/` into `src/shell/components/`:
- `AppShell.tsx`
- `MainNav.tsx`
- `UserMenu.tsx`
- `index.ts`

No modifications needed — they accept all dependencies via props.

## Step 6: Login page

`src/pages/LoginPage.tsx`:
```typescript
import { GitBranch } from 'lucide-react'
import { supabase } from '../lib/supabase'

export function LoginPage() {
  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/projects` }
    })
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center">
            <GitBranch size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">OST App</h1>
            <p className="text-xs text-slate-400">Product discovery</p>
          </div>
        </div>
        <div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Gestiona tu Opportunity Solution Tree con evaluación IA y colaboración en tiempo real.
          </p>
        </div>
        <button
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white hover:bg-slate-50 text-slate-900 font-semibold text-sm rounded-xl transition-colors"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" className="w-5 h-5" />
          Continuar con Google
        </button>
      </div>
    </div>
  )
}
```

## Step 7: Auth guard

`src/components/AuthGuard.tsx`:
```typescript
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen bg-slate-950" /> // blank during load
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}
```

## Step 8: Router

`src/App.tsx`:
```typescript
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { AuthGuard } from './components/AuthGuard'
import { LoginPage } from './pages/LoginPage'
import { ProjectsPage } from './pages/ProjectsPage'
// ... other page imports

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/projects" replace />} />
          <Route path="/projects" element={<AuthGuard><ProjectsPage /></AuthGuard>} />
          <Route path="/ost-tree" element={<AuthGuard><OSTTreePage /></AuthGuard>} />
          <Route path="/opportunity/:id" element={<AuthGuard><OpportunityDetailPage /></AuthGuard>} />
          <Route path="/ai-evaluation/:opportunityId" element={<AuthGuard><AIEvaluationPage /></AuthGuard>} />
          <Route path="/business-context" element={<AuthGuard><BusinessContextPage /></AuthGuard>} />
          <Route path="/settings" element={<AuthGuard><div className="p-8 text-slate-400">Settings — coming soon</div></AuthGuard>} />
          <Route path="/help" element={<AuthGuard><div className="p-8 text-slate-400">Help — coming soon</div></AuthGuard>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
```

## Step 9: Shared shell wrapper

`src/components/ShellWrapper.tsx`:
```typescript
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { AppShell } from '../shell/components'

export function ShellWrapper({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <AppShell
      user={{
        name: user?.user_metadata?.full_name ?? user?.email ?? 'Usuario',
        avatarUrl: user?.user_metadata?.avatar_url,
      }}
      currentPath={location.pathname}
      onNavigate={navigate}
      onLogout={handleLogout}
    >
      {children}
    </AppShell>
  )
}
```

Then wrap each page's content in `<ShellWrapper>`.

## Supabase: enable Google OAuth

1. Go to Supabase dashboard → Authentication → Providers
2. Enable Google
3. Add your Google OAuth credentials (from Google Cloud Console)
4. Set redirect URL: `https://your-project.supabase.co/auth/v1/callback`

---

## Acceptance criteria

- [ ] `npm run dev` starts without errors
- [ ] `/login` shows Google OAuth button
- [ ] Clicking "Continuar con Google" initiates OAuth flow
- [ ] After successful login, user is redirected to `/projects`
- [ ] Visiting any authenticated route without a session redirects to `/login`
- [ ] Sidebar visible on desktop (220px), icon-only on tablet (64px), hidden on mobile
- [ ] Mobile header shows hamburger, clicking opens drawer
- [ ] UserMenu displays user's name and avatar
- [ ] Clicking logout signs out and redirects to `/login`
- [ ] Active nav item is highlighted
- [ ] Dark mode is default (slate-950 background)
- [ ] Nunito Sans font loaded and applied
