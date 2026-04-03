# Shell — AppShell

## Overview

Persistent sidebar layout that wraps all sections of OST App. The sidebar contains the logo/brand, main navigation, and user menu at the bottom. Section content renders in the main area to the right.

## Navigation Structure

Primary navigation items (section routes):
- **OST Tree** (`/ost-tree`) — Main opportunity tree view
- **Opportunity Detail** (`/opportunity`) — Full detail panel
- **AI Evaluation** (`/ai-evaluation`) — Claude Sonnet evaluation history
- **Business Context** (`/business-context`) — Strategic context configuration

Utility navigation items (separated by divider):
- **Settings** (`/settings`)
- **Help** (`/help`)

## Layout Behavior

| Breakpoint | Sidebar | Content |
|------------|---------|---------|
| Desktop (`lg+`) | Fixed, full labels, `w-56` | Fills remaining width |
| Tablet (`md`) | Collapsed to icons only, `w-16`, tooltip on hover | Fills remaining width |
| Mobile (`sm`) | Hidden, header with hamburger + drawer overlay | Full width |

## User Menu

Located at the bottom of the sidebar. Shows avatar initials (generated from name), user name, and logout option in a popover that opens upward.

## Design Notes

- Logo mark: `bg-red-500` rounded square with `GitBranch` icon
- Active nav item: `bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400`
- Sidebar bg: `bg-white dark:bg-slate-900`
- Page bg: `bg-slate-50 dark:bg-slate-950`

## Usage

```tsx
import { AppShell } from './components'

const navItems = [
  { label: 'OST Tree', href: '/ost-tree', isActive: true },
  { label: 'Opportunity Detail', href: '/opportunity' },
  { label: 'AI Evaluation', href: '/ai-evaluation' },
  { label: 'Business Context', href: '/business-context' },
  { label: 'Settings', href: '/settings' },
  { label: 'Help', href: '/help' },
]

<AppShell
  navigationItems={navItems}
  user={{ name: 'Alex Morgan' }}
  onNavigate={(href) => router.push(href)}
  onLogout={() => supabase.auth.signOut()}
  onNavigateToProjects={() => router.push('/projects')}
>
  <YourSectionComponent />
</AppShell>
```
