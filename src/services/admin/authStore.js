const KEY = 'lkk_admin_session'

/**
 * @returns {{ accessToken: string, user: { id: string, username: string, displayName?: string | null, role: string, isActive: boolean } } | null}
 */
export function getAdminSession() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!data?.accessToken || !data?.user?.username) return null
    return data
  } catch {
    return null
  }
}

export function isAdminLoggedIn() {
  return getAdminSession() !== null
}

export function isAdminRole() {
  return getAdminSession()?.user?.role === 'admin'
}

/**
 * @param {{ accessToken: string, user: object }} login
 */
export function saveAdminSession(login) {
  const session = {
    accessToken: login.accessToken,
    user: login.user,
  }
  localStorage.setItem(KEY, JSON.stringify(session))
  return session
}

/**
 * @param {object} user
 */
export function updateAdminUser(user) {
  const session = getAdminSession()
  if (!session) return
  localStorage.setItem(KEY, JSON.stringify({ ...session, user }))
}

export function logoutAdmin() {
  localStorage.removeItem(KEY)
}
