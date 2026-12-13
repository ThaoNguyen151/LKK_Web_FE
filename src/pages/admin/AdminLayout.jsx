import { useEffect, useState } from 'react'
import {
  AppBar,
  Box,
  Button,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Snackbar,
  Toolbar,
  Typography,
} from '@mui/material'
import { ROUTES } from '@utils'
import {
  getAdminSession,
  isAdminRole,
  logoutAdmin,
} from '@services/admin/authStore'
import { api } from '@services/admin/api'
import { NotifyContext } from './notify'

/**
 * @typedef {{ id: string, label: string }} ActivityNavTag
 * @typedef {{ id: string, label: string, tags: ActivityNavTag[] }} ActivityNavGroup
 */

const BAR_HEIGHT = 64

const NAV = [
  { id: 'profile', label: 'Trang cá nhân', href: `${ROUTES.ADMIN}/profile` },
  { id: 'news', label: 'Tin tức', href: `${ROUTES.ADMIN}/news` },
  { id: 'library', label: 'Thư viện', href: `${ROUTES.ADMIN}/library` },
  { id: 'activities', label: 'Hoạt động', href: `${ROUTES.ADMIN}/activities` },
]

const ADMIN_NAV = [
  { id: 'staff', label: 'Nhân sự', href: `${ROUTES.ADMIN}/staff` },
]

/**
 * @param {{
 *   active: string,
 *   activityCategoryId?: string,
 *   activityTagId?: string,
 *   children: import('react').ReactNode,
 * }} props
 */
export function AdminLayout({
  active,
  activityCategoryId = '',
  activityTagId = '',
  children,
}) {
  const session = getAdminSession()
  const [notice, setNotice] = useState('')
  const [activityGroups, setActivityGroups] = useState(
    /** @type {ActivityNavGroup[]} */ ([])
  )
  const items = isAdminRole() ? [...NAV, ...ADMIN_NAV] : NAV
  const openGroup = activityGroups.find(
    group => group.id === activityCategoryId
  )

  useEffect(() => {
    if (active !== 'activities') return
    api('/api/v1/activities/lookups', { auth: false })
      .then(groups =>
        setActivityGroups(
          /** @type {ActivityNavGroup[]} */ (
            Array.isArray(groups) ? groups : []
          )
        )
      )
      .catch(() => setActivityGroups([]))
  }, [active])

  async function handleLogout() {
    try {
      await api('/api/v1/auth/logout', { method: 'POST' })
    } catch {
      /* Phiên hết hạn vẫn xóa token local. */
    }
    logoutAdmin()
    window.location.hash = `${ROUTES.ADMIN}/login`
  }

  return (
    <NotifyContext.Provider value={setNotice}>
      <Box
        sx={{
          display: 'flex',
          minHeight: '100dvh',
          bgcolor: 'background.default',
        }}
      >
        <AppBar position="fixed" color="inherit" elevation={0}>
          <Toolbar sx={{ minHeight: BAR_HEIGHT, height: BAR_HEIGHT, px: 2 }}>
            <Typography variant="h6" color="primary" sx={{ flexGrow: 1 }}>
              Quản trị LKK
            </Typography>
            <Typography variant="body2" sx={{ mr: 2 }}>
              {session?.user?.displayName || session?.user?.username}
            </Typography>
            <Button href={`#${ROUTES.HOME}`} color="inherit">
              Xem site
            </Button>
            <Button color="primary" onClick={handleLogout}>
              Đăng xuất
            </Button>
          </Toolbar>
        </AppBar>
        <Drawer
          variant="permanent"
          sx={{
            width: 240,
            flexShrink: 0,
            [`& .MuiDrawer-paper`]: {
              width: 240,
              boxSizing: 'border-box',
              top: BAR_HEIGHT,
              height: `calc(100% - ${BAR_HEIGHT}px)`,
              overflowY: 'auto',
            },
          }}
        >
          <Divider />
          <List disablePadding>
            {items.map(item => (
              <Box key={item.id}>
                <ListItemButton
                  selected={
                    active === item.id &&
                    !(item.id === 'activities' && activityCategoryId)
                  }
                  href={`#${item.href}`}
                  component="a"
                >
                  <ListItemText primary={item.label} />
                </ListItemButton>
                {item.id === 'activities' && active === 'activities'
                  ? activityGroups.map(group => (
                      <Box key={group.id}>
                        <ListItemButton
                          selected={
                            activityCategoryId === group.id && !activityTagId
                          }
                          href={`#${ROUTES.ADMIN}/activities/${group.id}`}
                          component="a"
                          sx={{ pl: 4, py: 0.75 }}
                        >
                          <ListItemText
                            primary={group.label}
                            slotProps={{ primary: { variant: 'body2' } }}
                          />
                        </ListItemButton>
                        {openGroup?.id === group.id
                          ? group.tags.map(tag => (
                              <ListItemButton
                                key={tag.id}
                                selected={activityTagId === tag.id}
                                href={`#${ROUTES.ADMIN}/activities/${group.id}/${tag.id}`}
                                component="a"
                                sx={{ pl: 6, py: 0.5 }}
                              >
                                <ListItemText
                                  primary={tag.label}
                                  slotProps={{ primary: { variant: 'body2' } }}
                                />
                              </ListItemButton>
                            ))
                          : null}
                      </Box>
                    ))
                  : null}
              </Box>
            ))}
          </List>
        </Drawer>
        <Box component="main" sx={{ flexGrow: 1, p: 3, mt: `${BAR_HEIGHT}px` }}>
          {children}
        </Box>
        <Snackbar
          open={Boolean(notice)}
          autoHideDuration={3500}
          message={notice}
          onClose={() => setNotice('')}
        />
      </Box>
    </NotifyContext.Provider>
  )
}
