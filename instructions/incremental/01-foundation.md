# Milestone 1: Foundation

## Goal

Scaffold the project, configure Tailwind v4 with the Paradigma design tokens, define all TypeScript data shape interfaces, and wire up the routing skeleton — so every subsequent milestone has a clean base to build on.

---

## Step 1: Project scaffold

```bash
npm create vite@latest ost-app -- --template react-ts
cd ost-app
npm install tailwindcss @tailwindcss/vite lucide-react motion @supabase/supabase-js react-router-dom
```

`vite.config.ts`:
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({ plugins: [react(), tailwindcss()] })
```

---

## Step 2: Design tokens

Copy `design-system/tokens.css` into `src/index.css` (replace the default content):

```css
@import "tailwindcss";

@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,opsz,wght@0,6..12,300;0,6..12,400;0,6..12,600;0,6..12,700;0,6..12,800;1,6..12,400;1,6..12,600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

@theme {
  --font-sans: 'Nunito Sans', ui-sans-serif, system-ui, sans-serif;
  --font-mono: 'IBM Plex Mono', ui-monospace, 'Courier New', monospace;
}

html {
  font-family: var(--font-sans);
}
```

All colors use Tailwind's built-in `red`, `rose`, and `slate` scales — no custom config needed. See `design-system/tailwind-colors.md` for the full reference.

Key patterns:
```
Page bg (dark):    bg-slate-950
Page bg (light):   bg-slate-50
Card (dark):       bg-slate-900
Card (light):      bg-white
Primary CTA:       bg-red-500 hover:bg-red-600 text-white
Active nav:        bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400
Border (dark):     border-slate-800
Border (light):    border-slate-200
```

`src/main.tsx`:
```typescript
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

---

## Step 3: TypeScript data shapes

Create `src/types/index.ts` and paste the full contents of `data-shapes/overview.ts`. This file defines all shared types and component prop interfaces used across every section.

Key types at a glance:

```typescript
// Shared enums
type ProjectRole = 'admin' | 'usuario' | 'viewer'
type OpportunityStatus = 'activa' | 'descartada'
type EvidenceType = 'cita' | 'hecho' | 'observacion'
type HypothesisStatus = 'to do' | 'en curso' | 'terminada'
type ExperimentStatus = 'to do' | 'en curso' | 'terminada'
type EffortImpact = 'bajo' | 'medio' | 'alto'
```

---

## Step 4: Supabase client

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

---

## Step 5: Routing skeleton

`src/App.tsx` — wire up all routes as stubs so navigation works end-to-end from day one:

```typescript
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { AuthGuard } from './components/AuthGuard'
import { LoginPage } from './pages/LoginPage'

// Stub pages — replace with real implementations in subsequent milestones
const Stub = ({ label }: { label: string }) => (
  <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
    {label} — coming soon
  </div>
)

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/projects" replace />} />
          <Route path="/projects" element={<AuthGuard><Stub label="Projects" /></AuthGuard>} />
          <Route path="/ost-tree" element={<AuthGuard><Stub label="OST Tree" /></AuthGuard>} />
          <Route path="/opportunity/:id" element={<AuthGuard><Stub label="Opportunity Detail" /></AuthGuard>} />
          <Route path="/ai-evaluation/:opportunityId" element={<AuthGuard><Stub label="AI Evaluation" /></AuthGuard>} />
          <Route path="/business-context" element={<AuthGuard><Stub label="Business Context" /></AuthGuard>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
```

---

## Acceptance criteria

- [ ] `npm run dev` starts without errors
- [ ] `localhost:5173` loads a blank page (dark slate-950 background)
- [ ] Nunito Sans font is loaded and applied globally
- [ ] All routes resolve without 404 (stubs acceptable)
- [ ] `/login` route exists (will be built in Milestone 2)
- [ ] No TypeScript errors in `src/types/index.ts`
- [ ] `.env.local` is in place with Supabase credentials (can be placeholder values for now)
