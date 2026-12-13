import { useEffect, useState } from 'react'
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { api } from '@services/admin/api'
import { useNotify } from './notify'

/**
 * @typedef {{
 *   id: string,
 *   username: string,
 *   displayName: string,
 *   role: string,
 *   isActive: boolean,
 * }} StaffUser
 */

/** @param {unknown} err */
function errorMessage(err) {
  return err instanceof Error ? err.message : 'Có lỗi xảy ra.'
}

export function AdminStaff() {
  const notify = useNotify()
  const [users, setUsers] = useState(/** @type {StaffUser[]} */ ([]))
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [reset, setReset] = useState(/** @type {StaffUser | null} */ (null))
  const [password, setPassword] = useState('')

  async function load() {
    try {
      setUsers(await api('/api/v1/auth/users'))
      setError('')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  useEffect(() => {
    let cancelled = false
    api('/api/v1/auth/users')
      .then(data => {
        if (cancelled) return
        setUsers(data)
        setError('')
      })
      .catch(err => {
        if (!cancelled) setError(errorMessage(err))
      })
    return () => {
      cancelled = true
    }
  }, [])

  /** @param {import('react').FormEvent} event */
  async function create(event) {
    event.preventDefault()
    const data = new FormData(
      /** @type {HTMLFormElement} */ (event.currentTarget)
    )
    try {
      await api('/api/v1/auth/register', {
        method: 'POST',
        body: {
          username: data.get('username'),
          password: data.get('password'),
          displayName: data.get('displayName'),
        },
      })
      setCreating(false)
      notify('Đã tạo tài khoản staff.')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function resetPassword() {
    if (!reset) return
    try {
      await api(`/api/v1/auth/users/${reset.id}/reset-password`, {
        method: 'POST',
        body: { newPassword: password },
      })
      setReset(null)
      setPassword('')
      notify('Đã đặt lại mật khẩu staff.')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const staff = users.filter(user => user.role === 'staff')
  const admins = users.filter(user => user.role === 'admin')

  return (
    <Stack spacing={3}>
      <Stack direction="row" sx={{ alignItems: 'center' }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          Nhân sự
        </Typography>
        <Button variant="contained" onClick={() => setCreating(true)}>
          Thêm staff
        </Button>
      </Stack>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Typography variant="subtitle1">Staff</Typography>
      <UserTable users={staff} onReset={setReset} />
      <Typography variant="subtitle1">Admin khác</Typography>
      <UserTable users={admins} />

      <Dialog open={creating} onClose={() => setCreating(false)}>
        <DialogTitle>Tạo staff</DialogTitle>
        <Stack component="form" onSubmit={create}>
          <DialogContent>
            <Stack spacing={2}>
              <TextField name="username" label="Tên đăng nhập" required />
              <TextField name="displayName" label="Tên hiển thị" required />
              <TextField
                name="password"
                label="Mật khẩu"
                type="password"
                required
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreating(false)}>Hủy</Button>
            <Button type="submit" variant="contained">
              Tạo
            </Button>
          </DialogActions>
        </Stack>
      </Dialog>

      <Dialog open={Boolean(reset)} onClose={() => setReset(null)}>
        <DialogTitle>Đặt lại mật khẩu {reset?.username}</DialogTitle>
        <DialogContent>
          <TextField
            sx={{ mt: 1 }}
            label="Mật khẩu mới"
            type="password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReset(null)}>Hủy</Button>
          <Button variant="contained" onClick={resetPassword}>
            Lưu
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}

/**
 * @param {{ users: StaffUser[], onReset?: (user: StaffUser) => void }} props
 */
function UserTable({ users, onReset }) {
  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>Tên đăng nhập</TableCell>
          <TableCell>Tên hiển thị</TableCell>
          <TableCell>Vai trò</TableCell>
          <TableCell>Trạng thái</TableCell>
          <TableCell />
        </TableRow>
      </TableHead>
      <TableBody>
        {users.map(user => (
          <TableRow key={user.id}>
            <TableCell>{user.username}</TableCell>
            <TableCell>{user.displayName}</TableCell>
            <TableCell>
              <Chip
                size="small"
                label={user.role}
                color={user.role === 'admin' ? 'primary' : 'default'}
              />
            </TableCell>
            <TableCell>{user.isActive ? 'Đang dùng' : 'Khóa'}</TableCell>
            <TableCell align="right">
              {onReset && user.role === 'staff' ? (
                <Button size="small" onClick={() => onReset(user)}>
                  Đặt lại mật khẩu
                </Button>
              ) : null}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
