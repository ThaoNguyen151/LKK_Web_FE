import { useEffect, useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  Switch,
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
 *   title: string,
 *   source: string,
 *   date: string,
 *   href?: string | null,
 *   imageSrc?: string | null,
 *   isPublished: boolean,
 *   sortOrder: number,
 * }} NewsItem
 * @typedef {{
 *   id?: string,
 *   title: string,
 *   source: string,
 *   date: string,
 *   href: string,
 *   imageSrc: string,
 *   isPublished: boolean,
 *   sortOrder: number | string,
 * }} NewsForm
 */

/** @param {unknown} err */
function errorMessage(err) {
  return err instanceof Error ? err.message : 'Có lỗi xảy ra.'
}

const EMPTY = {
  title: '',
  source: '',
  date: '',
  href: '',
  imageSrc: '',
  isPublished: false,
  sortOrder: 0,
}

export function AdminNews() {
  const notify = useNotify()
  const [items, setItems] = useState(/** @type {NewsItem[]} */ ([]))
  const [query, setQuery] = useState('')
  const [publishFilter, setPublishFilter] = useState('all')
  const [error, setError] = useState('')
  const [form, setForm] = useState(/** @type {NewsForm | null} */ (null))

  /** @param {Partial<NewsForm>} patch */
  function patchForm(patch) {
    setForm(current => (current ? { ...current, ...patch } : current))
  }

  /** @param {string} [search] */
  async function load(search = query) {
    setError('')
    try {
      const data = await api(
        `/api/v1/news/manage?query=${encodeURIComponent(search)}`
      )
      setItems(data)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  useEffect(() => {
    let cancelled = false
    api('/api/v1/news/manage?query=')
      .then(data => {
        if (!cancelled) setItems(data)
      })
      .catch(err => {
        if (!cancelled) setError(errorMessage(err))
      })
    return () => {
      cancelled = true
    }
  }, [])

  /** @param {NewsItem | null} item */
  function edit(item) {
    setForm(
      item
        ? {
            id: item.id,
            title: item.title,
            source: item.source,
            date: item.date,
            href: item.href || '',
            imageSrc: item.imageSrc || '',
            isPublished: item.isPublished,
            sortOrder: item.sortOrder,
          }
        : { ...EMPTY }
    )
  }

  async function save() {
    if (!form) return
    const body = {
      title: form.title,
      source: form.source,
      date: form.date,
      href: form.href || null,
      imageSrc: form.imageSrc || null,
      isPublished: form.isPublished,
      sortOrder: Number(form.sortOrder) || 0,
    }
    try {
      if (form.id) {
        await api(`/api/v1/news/${form.id}`, { method: 'PUT', body })
      } else {
        await api('/api/v1/news', { method: 'POST', body })
      }
      setForm(null)
      notify('Đã lưu tin.')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  /** @param {NewsItem} item */
  async function remove(item) {
    if (!window.confirm(`Xóa tin “${item.title}”?`)) return
    try {
      await api(`/api/v1/news/${item.id}`, { method: 'DELETE' })
      notify('Đã xóa tin.')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function refresh() {
    try {
      const result = await api('/api/v1/news/refresh', { method: 'POST' })
      notify(result.message || 'Đã làm mới tin.')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          Tin tức
        </Typography>
        <Button variant="outlined" onClick={refresh}>
          Kéo tin mới
        </Button>
        <Button variant="contained" onClick={() => edit(null)}>
          Thêm tin
        </Button>
      </Stack>
      <Stack direction="row" spacing={1}>
        <TextField
          size="small"
          label="Tìm kiếm"
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
        <Button onClick={() => load(query)}>Tìm</Button>
        <TextField
          select
          size="small"
          label="Xuất bản"
          value={publishFilter}
          onChange={event => setPublishFilter(event.target.value)}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="all">Tất cả</MenuItem>
          <MenuItem value="published">Đã xuất bản</MenuItem>
          <MenuItem value="draft">Chưa xuất bản</MenuItem>
        </TextField>
      </Stack>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Tiêu đề</TableCell>
            <TableCell>Nguồn</TableCell>
            <TableCell>Ngày</TableCell>
            <TableCell>Xuất bản</TableCell>
            <TableCell />
          </TableRow>
        </TableHead>
        <TableBody>
          {items
            .filter(item => {
              if (publishFilter === 'published') return item.isPublished
              if (publishFilter === 'draft') return !item.isPublished
              return true
            })
            .map(item => (
              <TableRow key={item.id}>
                <TableCell>{item.title}</TableCell>
                <TableCell>{item.source}</TableCell>
                <TableCell>{item.date}</TableCell>
                <TableCell>{item.isPublished ? 'Có' : 'Nháp'}</TableCell>
                <TableCell align="right">
                  <Button size="small" onClick={() => edit(item)}>
                    Sửa
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => remove(item)}
                  >
                    Xóa
                  </Button>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
      <Dialog open={Boolean(form)} onClose={() => setForm(null)} fullWidth>
        <DialogTitle>{form?.id ? 'Sửa tin' : 'Thêm tin'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Tiêu đề"
              value={form?.title || ''}
              onChange={event => patchForm({ title: event.target.value })}
              required
            />
            <TextField
              label="Nguồn"
              value={form?.source || ''}
              onChange={event => patchForm({ source: event.target.value })}
            />
            <TextField
              label="Ngày"
              value={form?.date || ''}
              onChange={event => patchForm({ date: event.target.value })}
            />
            <TextField
              label="Link bài"
              value={form?.href || ''}
              onChange={event => patchForm({ href: event.target.value })}
            />
            <TextField
              label="Link ảnh"
              value={form?.imageSrc || ''}
              onChange={event => patchForm({ imageSrc: event.target.value })}
            />
            <TextField
              label="Thứ tự"
              type="number"
              value={form?.sortOrder ?? 0}
              onChange={event => patchForm({ sortOrder: event.target.value })}
            />
            <Stack direction="row" sx={{ alignItems: 'center' }}>
              <Typography>Xuất bản</Typography>
              <Switch
                checked={Boolean(form?.isPublished)}
                onChange={event =>
                  patchForm({ isPublished: event.target.checked })
                }
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setForm(null)}>Hủy</Button>
          <Button variant="contained" onClick={save}>
            Lưu
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
