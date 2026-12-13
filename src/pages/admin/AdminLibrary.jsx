import { useEffect, useState } from 'react'
import {
  Alert,
  Button,
  Card,
  CardActions,
  CardMedia,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import { api } from '@services/admin/api'
import { useNotify } from './notify'

/**
 * @typedef {{
 *   id: string,
 *   src: string,
 *   alt: string,
 *   isPublished: boolean,
 *   sortOrder: number,
 * }} LibraryItem
 * @typedef {{
 *   id: string,
 *   src: string,
 *   alt: string,
 *   isPublished: boolean,
 *   sortOrder: number | string,
 *   file: File | null,
 * }} LibraryEdit
 */

/** @param {unknown} err */
function errorMessage(err) {
  return err instanceof Error ? err.message : 'Có lỗi xảy ra.'
}

export function AdminLibrary() {
  const notify = useNotify()
  const [items, setItems] = useState(/** @type {LibraryItem[]} */ ([]))
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [edit, setEdit] = useState(/** @type {LibraryEdit | null} */ (null))

  /** @param {Partial<LibraryEdit>} patch */
  function patchEdit(patch) {
    setEdit(current => (current ? { ...current, ...patch } : current))
  }

  async function load() {
    try {
      setItems(await api('/api/v1/library/manage'))
      setError('')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  useEffect(() => {
    let cancelled = false
    api('/api/v1/library/manage')
      .then(data => {
        if (cancelled) return
        setItems(data)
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
      await api('/api/v1/library', { method: 'POST', form: data })
      setCreating(false)
      notify('Đã thêm ảnh.')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function saveEdit() {
    if (!edit) return
    try {
      await api(`/api/v1/library/${edit.id}`, {
        method: 'PATCH',
        body: {
          alt: edit.alt,
          isPublished: edit.isPublished,
          sortOrder: Number(edit.sortOrder) || 0,
        },
      })
      if (edit.file) {
        const form = new FormData()
        form.append('file', edit.file)
        await api(`/api/v1/library/${edit.id}/file`, {
          method: 'PUT',
          form,
        })
      }
      setEdit(null)
      notify('Đã cập nhật ảnh.')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  /** @param {LibraryItem} item */
  async function remove(item) {
    if (!window.confirm('Xóa ảnh này?')) return
    try {
      await api(`/api/v1/library/${item.id}`, { method: 'DELETE' })
      notify('Đã xóa ảnh.')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <Stack spacing={2}>
      <Stack direction="row" sx={{ alignItems: 'center' }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          Thư viện
        </Typography>
        <Button variant="contained" onClick={() => setCreating(true)}>
          Thêm ảnh
        </Button>
      </Stack>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: 'wrap' }}>
        {items.map(item => (
          <Card key={item.id} sx={{ width: 220 }}>
            <CardMedia
              component="img"
              height="140"
              image={item.src}
              alt={item.alt}
            />
            <CardActions>
              <Typography variant="caption" sx={{ flexGrow: 1 }}>
                {item.isPublished ? 'Đã đăng' : 'Nháp'}
              </Typography>
              <Button
                size="small"
                onClick={() => setEdit({ ...item, file: null })}
              >
                Sửa
              </Button>
              <Button size="small" color="error" onClick={() => remove(item)}>
                Xóa
              </Button>
            </CardActions>
          </Card>
        ))}
      </Stack>

      <Dialog open={creating} onClose={() => setCreating(false)}>
        <DialogTitle>Thêm ảnh</DialogTitle>
        <Stack component="form" onSubmit={create}>
          <DialogContent>
            <Stack spacing={2}>
              <Button variant="outlined" component="label">
                Chọn file
                <input
                  hidden
                  name="file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  required
                />
              </Button>
              <TextField name="alt" label="Mô tả ảnh" />
              <TextField
                name="takenAt"
                label="Ngày chụp"
                type="date"
                required
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <Stack direction="row" sx={{ alignItems: 'center' }}>
                <Typography>Xuất bản</Typography>
                <Switch name="isPublished" value="true" />
              </Stack>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreating(false)}>Hủy</Button>
            <Button type="submit" variant="contained">
              Tải lên
            </Button>
          </DialogActions>
        </Stack>
      </Dialog>

      <Dialog open={Boolean(edit)} onClose={() => setEdit(null)}>
        <DialogTitle>Sửa ảnh</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Mô tả"
              value={edit?.alt || ''}
              onChange={event => patchEdit({ alt: event.target.value })}
            />
            <TextField
              label="Thứ tự"
              type="number"
              value={edit?.sortOrder ?? 0}
              onChange={event => patchEdit({ sortOrder: event.target.value })}
            />
            <Stack direction="row" sx={{ alignItems: 'center' }}>
              <Typography>Xuất bản</Typography>
              <Switch
                checked={Boolean(edit?.isPublished)}
                onChange={event =>
                  patchEdit({ isPublished: event.target.checked })
                }
              />
            </Stack>
            <Button variant="outlined" component="label">
              Đổi file
              <input
                hidden
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={event =>
                  patchEdit({ file: event.target.files?.[0] || null })
                }
              />
            </Button>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEdit(null)}>Hủy</Button>
          <Button variant="contained" onClick={saveEdit}>
            Lưu
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
