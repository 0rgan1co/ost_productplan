# Projects — UI Tests

## Empty State
- [ ] When `projects` array is empty and not creating, shows empty state with icon, heading "Sin proyectos todavía", description, and "Crear proyecto" button
- [ ] Clicking "Crear proyecto" in empty state enters creation mode

## Project Creation
- [ ] Clicking "Nuevo proyecto" button shows inline editable card at top of grid
- [ ] Name field is required — "Guardar" button is disabled when name is empty
- [ ] Pressing Enter in name field triggers save
- [ ] Pressing Escape cancels and removes the inline card
- [ ] After save, inline card disappears (parent should add to project list)
- [ ] Clicking "Cancelar" removes the inline card without saving

## Project Cards
- [ ] Each card shows: project name, description (or "Sin descripción" in italic), role badge, opportunity count, member avatars (max 4), "+N más" if more members, last activity relative timestamp
- [ ] Role badge color: admin=red, usuario=slate, viewer=slate muted
- [ ] Card has left border color matching role
- [ ] Clicking main body or name calls `onSelectProject(project.id)`
- [ ] Descartada/Activa badge shows correctly per role config
- [ ] Last activity shows relative time: "hace Xm", "hace Xh", "hace Xd"

## Member Avatars
- [ ] Up to 4 avatars shown stacked with negative margin
- [ ] If more than 4 members, shows "+N" count
- [ ] Clicking avatar area calls `onOpenMembers` (opens drawer)

## Members Drawer
- [ ] Drawer slides in from right when a project is selected
- [ ] Backdrop overlay dims content behind drawer
- [ ] Clicking backdrop closes drawer
- [ ] X button closes drawer
- [ ] Header shows "Miembros" label + project name (truncated if long)

### Admin view
- [ ] Each member row shows: avatar, name, email, role dropdown, delete button (visible on hover)
- [ ] Role dropdown calls `onChangeMemberRole(projectId, memberId, newRole)` on change
- [ ] Delete button calls `onRemoveMember(projectId, memberId)` on click

### Non-admin view
- [ ] Role dropdown is replaced by static badge
- [ ] No delete button visible
- [ ] No invite section shown

### Invite (admin only)
- [ ] Email input with mail icon
- [ ] Role selector dropdown
- [ ] "Invitar" button disabled when email is empty
- [ ] Button shows spinner when `inviteState.status === 'loading'`
- [ ] Button shows checkmark when `inviteState.status === 'success'`
- [ ] Success message shown: "Invitación enviada correctamente."
- [ ] Error message shown when `inviteState.status === 'error'`
- [ ] Pressing Enter in email input triggers invite

## Responsiveness
- [ ] 1 column on mobile
- [ ] 2 columns on sm breakpoint
- [ ] 3 columns on lg breakpoint
- [ ] "+ Nuevo proyecto" label hidden on mobile (shows "Nuevo")
- [ ] Drawer is full-width on mobile, `w-96` on sm+
