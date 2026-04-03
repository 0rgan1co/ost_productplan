# Section 1 — Projects

## Overview

Entry screen for the app. Displays all projects the authenticated user belongs to, with their role, metrics, members, and last activity. Supports inline project creation and a side drawer for member management.

## User Flows

1. **View projects** — Grid of rich project cards; empty state with CTA if no projects exist
2. **Create project** — Click "+" button; inline editable card appears at top of grid with name (required) and description fields; saves on Enter or button click
3. **Open project** — Click card body or name → navigates to OST Tree
4. **Manage members** — Click member avatars or "Gestionar" → opens right-side drawer
   - **Admin**: sees full member list with role dropdowns and delete buttons, plus invite form
   - **Usuario/Viewer**: sees read-only member list

## Components

- `ProjectList` — Main container, handles creation state and drawer open/close
- `ProjectCard` — Individual project card with metrics and member avatars
- `MembersDrawer` — Right-side drawer with member list and invite form

## Key UI Details

- Role badge colors: `admin` → red, `usuario` → slate, `viewer` → slate muted
- Card has colored left border based on user's role in that project
- Avatars: generated from name initials, deterministic color from first char
- Invite feedback: loading spinner → checkmark on success, error message on failure
- Grid: 1 col mobile, 2 col sm, 3 col lg
