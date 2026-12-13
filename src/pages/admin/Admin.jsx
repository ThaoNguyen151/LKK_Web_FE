import { useEffect } from 'react'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { ROUTES } from '@utils'
import { isAdminLoggedIn, isAdminRole } from '@services/admin/authStore'
import { adminTheme } from './theme'
import { AdminLogin } from './AdminLogin'
import { AdminLayout } from './AdminLayout'
import { AdminProfile } from './AdminProfile'
import { AdminNews } from './AdminNews'
import { AdminLibrary } from './AdminLibrary'
import { AdminActivities } from './AdminActivities'
import { AdminStaff } from './AdminStaff'

const SECTIONS = ['profile', 'news', 'library', 'activities', 'staff', 'login']

/**
 * @param {string} route
 */
function sectionOf(route) {
  const rest = route.slice(ROUTES.ADMIN.length).replace(/^\//, '').split('/')[0]
  return SECTIONS.includes(rest) ? rest : 'profile'
}

/**
 * @param {string} route
 */
function activityPath(route) {
  const parts = route.slice(ROUTES.ADMIN.length).replace(/^\//, '').split('/')
  return {
    categoryId: parts[0] === 'activities' ? parts[1] || '' : '',
    tagId: parts[0] === 'activities' ? parts[2] || '' : '',
  }
}

/**
 * @param {{ route: string }} props
 */
export function Admin({ route }) {
  const authed = isAdminLoggedIn()
  const section = sectionOf(route)
  const activity = activityPath(route)

  useEffect(() => {
    if (!authed && section !== 'login') {
      window.location.hash = `${ROUTES.ADMIN}/login`
      return
    }
    if (section === 'staff' && !isAdminRole()) {
      window.location.hash = `${ROUTES.ADMIN}/profile`
    }
  }, [authed, section])

  if (!authed || section === 'login') {
    return (
      <ThemeProvider theme={adminTheme}>
        <CssBaseline />
        <AdminLogin
          onSuccess={() => {
            window.location.hash = `${ROUTES.ADMIN}/profile`
          }}
        />
      </ThemeProvider>
    )
  }

  if (section === 'staff' && !isAdminRole()) return null

  return (
    <ThemeProvider theme={adminTheme}>
      <CssBaseline />
      <AdminLayout
        active={section}
        activityCategoryId={activity.categoryId}
        activityTagId={activity.tagId}
      >
        {section === 'profile' ? <AdminProfile /> : null}
        {section === 'news' ? <AdminNews /> : null}
        {section === 'library' ? <AdminLibrary /> : null}
        {section === 'activities' ? (
          <AdminActivities
            categoryId={activity.categoryId}
            tagId={activity.tagId}
          />
        ) : null}
        {section === 'staff' ? <AdminStaff /> : null}
      </AdminLayout>
    </ThemeProvider>
  )
}
