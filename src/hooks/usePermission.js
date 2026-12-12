import { useDb } from '../services/dataService'
export function useCan(module) {
  const db = useDb(['users', 'roles', 'settings'])
  const user = db.users.find((u) => u.id === db.settings.currentUserId) || db.users[0]
  const role = db.roles.find((r) => r.id === user?.roleId)
  const perms = role?.permissions?.[module] || []
  return (action = 'view') => perms.includes(action)
}
export function useCurrentUser() {
  const db = useDb(['users', 'roles', 'settings'])
  const user = db.users.find((u) => u.id === db.settings.currentUserId) || db.users[0]
  return { user, role: db.roles.find((r) => r.id === user?.roleId), roles: db.roles, users: db.users }
}
