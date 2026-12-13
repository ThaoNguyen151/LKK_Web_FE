import { useEffect, useState } from 'react'
import {
  Alert,
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { navigate } from '@utils'
import { api } from '@services/admin/api'
import {
  getAdminSession,
  logoutAdmin,
  updateAdminUser,
} from '@services/admin/authStore'
import { useNotify } from './notify'

/** @param {unknown} err */
function errorMessage(err) {
  return err instanceof Error ? err.message : 'Có lỗi xảy ra.'
}

export function AdminProfile() {
  const session = getAdminSession()
  const notify = useNotify()
  const [name, setName] = useState(session?.user?.displayName || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api('/api/v1/auth/me')
      .then(user => {
        updateAdminUser(user)
        setName(user.displayName || '')
      })
      .catch(err => setError(errorMessage(err)))
  }, [])

  /** @param {import('react').FormEvent} event */
  async function saveName(event) {
    event.preventDefault()
    setError('')
    try {
      const user = await api('/api/v1/auth/me', {
        method: 'PATCH',
        body: { displayName: name.trim() },
      })
      updateAdminUser(user)
      notify('Đã đổi tên hiển thị.')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  /** @param {import('react').FormEvent} event */
  async function savePassword(event) {
    event.preventDefault()
    setError('')
    try {
      await api('/api/v1/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      })
      setCurrentPassword('')
      setNewPassword('')
      notify('Đã đổi mật khẩu. Hãy đăng nhập lại.')
      logoutAdmin()
      navigate('/admin/login', true)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h5">Trang cá nhân</Typography>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={3}
        sx={{ alignItems: 'stretch' }}
      >
        <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <CardContent
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <Typography variant="subtitle1" sx={{ mb: 2 }}>
              Tài khoản {session?.user?.username} · {session?.user?.role}
            </Typography>
            <Stack component="form" spacing={2} onSubmit={saveName}>
              <TextField
                label="Tên hiển thị"
                value={name}
                onChange={event => setName(event.target.value)}
                required
              />
              <Button
                type="submit"
                variant="contained"
                sx={{ alignSelf: 'flex-start' }}
              >
                Lưu tên
              </Button>
            </Stack>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ mb: 2 }}>
              Đổi mật khẩu
            </Typography>
            <Stack component="form" spacing={2} onSubmit={savePassword}>
              <TextField
                label="Mật khẩu hiện tại"
                type="password"
                value={currentPassword}
                onChange={event => setCurrentPassword(event.target.value)}
                required
              />
              <TextField
                label="Mật khẩu mới"
                type="password"
                value={newPassword}
                onChange={event => setNewPassword(event.target.value)}
                required
              />
              <Button
                type="submit"
                variant="outlined"
                sx={{ alignSelf: 'flex-start' }}
              >
                Đổi mật khẩu
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Stack>
  )
}
