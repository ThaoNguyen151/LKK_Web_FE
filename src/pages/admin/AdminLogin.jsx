import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { api } from '@services/admin/api'
import { saveAdminSession } from '@services/admin/authStore'

/** @param {unknown} err */
function errorMessage(err) {
  return err instanceof Error ? err.message : ''
}

/**
 * @param {{ onSuccess: () => void }} props
 */
export function AdminLogin({ onSuccess }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  /** @param {import('react').FormEvent} event */
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const data = await api('/api/v1/auth/login', {
        method: 'POST',
        auth: false,
        body: { username: username.trim(), password },
      })
      saveAdminSession(data)
      onSuccess()
    } catch (err) {
      setError(errorMessage(err) || 'Không đăng nhập được.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'background.default',
        px: 2,
      }}
    >
      <Paper sx={{ width: '100%', maxWidth: 420, p: 4 }}>
        <Typography variant="overline" color="primary">
          LKK Admin
        </Typography>
        <Typography variant="h5" sx={{ mb: 2 }}>
          Đăng nhập
        </Typography>
        <Stack component="form" spacing={2} onSubmit={submit}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TextField
            label="Tên đăng nhập"
            value={username}
            onChange={event => setUsername(event.target.value)}
            autoComplete="username"
            required
          />
          <TextField
            label="Mật khẩu"
            type="password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
          <Button type="submit" variant="contained" disabled={busy}>
            {busy ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </Button>
        </Stack>
      </Paper>
    </Box>
  )
}
