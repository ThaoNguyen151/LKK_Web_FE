import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Paper,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import { api } from '@services/admin/api'
import { ROUTES, slugifyTitle } from '@utils'
import { useNotify } from './notify'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'

/**
 * @typedef {{ key: string, label: string }} ActivityField
 * @typedef {{ id: string, label: string, fields?: ActivityField[] }} ActivityTag
 * @typedef {{ id: string, label: string, tags?: ActivityTag[] }} ActivityCategory
 * @typedef {{
 *   id: string,
 *   categoryId: string,
 *   tabId: string,
 *   title: string,
 *   year?: string,
 *   isPublished?: boolean,
 * }} ActivityItem
 * @typedef {{
 *   id?: string,
 *   categoryId: string,
 *   tabId: string,
 *   slug: string,
 *   badge: string,
 *   title: string,
 *   subtitle: string,
 *   year: string,
 *   description: string,
 *   isPublished: boolean,
 *   attrs: Record<string, string>,
 * }} ActivityForm
 * @typedef {{ id: string, kind: 'image' | 'video' }} MediaTarget
 * @typedef {{ id: string, alt?: string, src?: string, sortOrder?: number }} GalleryImage
 * @typedef {{ id: string, label: string, code: string, sortOrder?: number }} VideoPart
 * @typedef {{
 *   id: string,
 *   title?: string,
 *   url?: string,
 *   episode?: number | null,
 *   partId?: string | null,
 *   thumbnailUrl?: string,
 *   sortOrder?: number,
 * }} ActivityVideo
 * @typedef {{ hasVideo?: boolean, parts?: VideoPart[], videos?: ActivityVideo[] }} VideoSection
 * @typedef {
 *   | { type: 'part-add' }
 *   | { type: 'part-edit', item: VideoPart }
 *   | { type: 'video-add' }
 *   | { type: 'video-edit', item: ActivityVideo }
 * } VideoMode
 */

/** @param {unknown} err */
function errorMessage(err) {
  return err instanceof Error ? err.message : 'Có lỗi xảy ra.'
}

const EMPTY = {
  categoryId: '',
  tabId: '',
  slug: '',
  badge: '',
  title: '',
  subtitle: '',
  year: '',
  description: '',
  isPublished: false,
  attrs: {},
}

/**
 * @param {{ categoryId: string, tagId: string }} props
 */
export function AdminActivities({ categoryId, tagId }) {
  const notify = useNotify()
  const [categories, setCategories] = useState(
    /** @type {ActivityCategory[]} */ ([])
  )
  const [items, setItems] = useState(/** @type {ActivityItem[]} */ ([]))
  const [error, setError] = useState('')
  const [form, setForm] = useState(/** @type {ActivityForm | null} */ (null))
  const [media, setMedia] = useState(/** @type {MediaTarget | null} */ (null))

  /** @param {Partial<ActivityForm>} patch */
  function patchForm(patch) {
    setForm(current => (current ? { ...current, ...patch } : current))
  }

  const category = categories.find(item => item.id === form?.categoryId)
  const tags = category?.tags || []
  const fields = tags.find(item => item.id === form?.tabId)?.fields || []

  async function load() {
    try {
      const [taxonomy, rows] = await Promise.all([
        api('/api/v1/activities/lookups', { auth: false }),
        api('/api/v1/activities/manage'),
      ])
      setCategories(taxonomy)
      setItems(rows)
      setError('')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  useEffect(() => {
    api('/api/v1/activities/lookups', { auth: false })
      .then(data => setCategories(Array.isArray(data) ? data : []))
      .catch(err => setError(errorMessage(err)))
  }, [])

  useEffect(() => {
    if (!categoryId || !tagId) return
    let cancelled = false
    Promise.all([
      api('/api/v1/activities/lookups', { auth: false }),
      api('/api/v1/activities/manage'),
    ])
      .then(([taxonomy, rows]) => {
        if (cancelled) return
        setCategories(taxonomy)
        setItems(rows)
        setError('')
      })
      .catch(err => {
        if (!cancelled) setError(errorMessage(err))
      })
    return () => {
      cancelled = true
    }
  }, [categoryId, tagId])

  /**
   * @param {string} categoryId
   * @param {string} tabId
   */
  function openCreate(categoryId, tabId) {
    const categoryItem =
      categories.find(item => item.id === categoryId) || categories[0]
    const tagId = tabId || categoryItem?.tags?.[0]?.id || ''
    setForm({
      ...EMPTY,
      categoryId: categoryItem?.id || '',
      tabId: tagId,
    })
  }

  /** @param {ActivityItem} item */
  async function openEdit(item) {
    const detail = await api(`/api/v1/activities/${item.id}/manage`)
    setForm({
      id: detail.id,
      categoryId: detail.categoryId,
      tabId: detail.tabId,
      slug: detail.slug,
      badge: detail.badge || '',
      title: detail.title,
      subtitle: detail.subtitle || '',
      year: detail.year || '',
      description: detail.description || '',
      isPublished: detail.isPublished,
      attrs: { ...detail.attrs },
    })
  }

  async function save() {
    if (!form) return
    const body = {
      categoryId: form.categoryId,
      tabId: form.tabId,
      slug: form.slug,
      badge: form.badge,
      title: form.title,
      subtitle: form.subtitle,
      year: form.year,
      description: form.description,
      isPublished: form.isPublished,
      attrs: form.attrs,
    }
    try {
      if (form.id) {
        await api(`/api/v1/activities/${form.id}`, { method: 'PUT', body })
      } else {
        await api('/api/v1/activities', { method: 'POST', body })
      }
      setForm(null)
      notify('Đã lưu hoạt động.')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  /** @param {ActivityItem} item */
  async function remove(item) {
    if (!window.confirm(`Xóa “${item.title}”?`)) return
    try {
      await api(`/api/v1/activities/${item.id}`, { method: 'DELETE' })
      notify('Đã xóa hoạt động.')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const group = categories.find(item => item.id === categoryId)
  const tag = group?.tags?.find(item => item.id === tagId)
  const rows = items.filter(
    item => item.categoryId === categoryId && item.tabId === tagId
  )

  if (!tagId) {
    const choices = categoryId ? group?.tags || [] : categories
    const title = categoryId ? group?.label || 'Hoạt động' : 'Hoạt động'
    const backHref = categoryId ? `${ROUTES.ADMIN}/activities` : ''
    return (
      <Stack spacing={2}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          {backHref ? (
            <Button
              component="a"
              href={`${backHref}`}
              startIcon={<ArrowBackIcon />}
            >
              Quay lại
            </Button>
          ) : null}
          <Typography variant="h5">{title}</Typography>
        </Stack>
        {error ? <Alert severity="error">{error}</Alert> : null}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 2,
          }}
        >
          {choices.map(item => (
            <Button
              key={item.id}
              component="a"
              href={
                categoryId
                  ? `${ROUTES.ADMIN}/activities/${categoryId}/${item.id}`
                  : `${ROUTES.ADMIN}/activities/${item.id}`
              }
              variant="outlined"
              sx={{ minHeight: 88, fontSize: '1.15rem', py: 2 }}
            >
              {item.label}
            </Button>
          ))}
        </Box>
      </Stack>
    )
  }

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Button
          component="a"
          href={`${ROUTES.ADMIN}/activities/${categoryId}`}
          startIcon={<ArrowBackIcon />}
        >
          Quay lại
        </Button>
        <Typography variant="h5">
          {group?.label || 'Hoạt động'}
          {tag ? ` · ${tag.label}` : ''}
        </Typography>
      </Stack>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', mb: 1.5 }}
        >
          <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>
            {tag?.label || tagId}
          </Typography>
          <Button size="small" onClick={() => openCreate(categoryId, tagId)}>
            Thêm
          </Button>
        </Stack>
        <Stack spacing={1.5} divider={<Divider flexItem />}>
          {rows.map(item => (
            <Stack
              key={item.id}
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{ alignItems: { sm: 'center' } }}
            >
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography>{item.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {[item.year, item.isPublished ? 'Đã đăng' : 'Nháp']
                    .filter(Boolean)
                    .join(' · ')}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1}>
                <Button size="small" onClick={() => openEdit(item)}>
                  Sửa
                </Button>
                <Button
                  size="small"
                  onClick={() => setMedia({ id: item.id, kind: 'image' })}
                >
                  Ảnh
                </Button>
                <Button
                  size="small"
                  onClick={() => setMedia({ id: item.id, kind: 'video' })}
                >
                  Video
                </Button>
                <Button size="small" color="error" onClick={() => remove(item)}>
                  Xóa
                </Button>
              </Stack>
            </Stack>
          ))}
        </Stack>
        {rows.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Chưa có hoạt động trong mục này.
          </Typography>
        ) : null}
      </Paper>

      <Dialog
        open={Boolean(form)}
        onClose={() => setForm(null)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          {form?.id ? 'Sửa hoạt động' : 'Thêm hoạt động'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <Stack spacing={2}>
              <Typography variant="subtitle2">Nhóm và tag</Typography>
              <TextField
                select
                label="Nhóm"
                value={form?.categoryId || ''}
                onChange={event => {
                  const value = event.target.value
                  const next = categories.find(item => item.id === value)
                  setForm(current =>
                    current
                      ? {
                          ...current,
                          categoryId: value,
                          tabId: next?.tags?.[0]?.id || '',
                          attrs: {},
                        }
                      : current
                  )
                }}
              >
                {categories.map(item => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Tag"
                value={form?.tabId || ''}
                onChange={event =>
                  patchForm({ tabId: event.target.value, attrs: {} })
                }
              >
                {tags.map(item => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <Divider />
            <Stack spacing={2}>
              <Typography variant="subtitle2">Thông tin chung</Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 2,
                }}
              >
                <TextField
                  label="Tiêu đề"
                  value={form?.title || ''}
                  onChange={event => {
                    const title = event.target.value
                    patchForm({ title, slug: slugifyTitle(title) })
                  }}
                />
                <TextField
                  label="Slug"
                  value={form?.slug || ''}
                  helperText="Tự tạo từ tiêu đề: chữ thường, không dấu, gạch ngang."
                  slotProps={{ input: { readOnly: true } }}
                />
                <TextField
                  label="Phụ đề"
                  value={form?.subtitle || ''}
                  onChange={event =>
                    patchForm({ subtitle: event.target.value })
                  }
                />
                <TextField
                  label="Huy hiệu"
                  value={form?.badge || ''}
                  onChange={event => patchForm({ badge: event.target.value })}
                />
                <TextField
                  label="Năm"
                  value={form?.year || ''}
                  onChange={event => patchForm({ year: event.target.value })}
                />
              </Box>
              <TextField
                label="Mô tả"
                multiline
                minRows={3}
                value={form?.description || ''}
                onChange={event =>
                  patchForm({ description: event.target.value })
                }
              />
            </Stack>
            <Divider />
            <Stack spacing={2}>
              <Typography variant="subtitle2">
                Thuộc tính{' '}
                {tags.find(item => item.id === form?.tabId)?.label || ''}
              </Typography>
              {fields.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Tag này không có thuộc tính riêng.
                </Typography>
              ) : (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: 2,
                  }}
                >
                  {fields.map(field => (
                    <TextField
                      key={field.key}
                      label={field.label}
                      value={form?.attrs?.[field.key] || ''}
                      onChange={event => {
                        const value = event.target.value
                        setForm(current =>
                          current
                            ? {
                                ...current,
                                attrs: { ...current.attrs, [field.key]: value },
                              }
                            : current
                        )
                      }}
                    />
                  ))}
                </Box>
              )}
            </Stack>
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

      <ActivityImages
        activityId={media?.kind === 'image' ? media.id : null}
        onClose={() => setMedia(null)}
        onError={setError}
        onSaved={notify}
      />
      <ActivityVideos
        activityId={media?.kind === 'video' ? media.id : null}
        onClose={() => setMedia(null)}
        onError={setError}
        onSaved={notify}
      />
    </Stack>
  )
}

/** @param {Array<{ sortOrder?: number }> | null | undefined} rows */
function nextOrder(rows) {
  if (!rows?.length) return 1
  return (
    rows.reduce((max, row) => Math.max(max, Number(row.sortOrder) || 0), 0) + 1
  )
}

/**
 * @param {string} label
 * @param {Set<string>} taken
 */
function codeFromLabel(label, taken) {
  const base = label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
  let code = base || 'phan'
  let n = 2
  while (taken.has(code)) {
    const suffix = `-${n}`
    code = `${(base || 'phan').slice(0, 64 - suffix.length)}${suffix}`
    n += 1
  }
  return code
}

/**
 * @param {{
 *   activityId: string | null,
 *   onClose: () => void,
 *   onError: (message: string) => void,
 *   onSaved: (message: string) => void,
 * }} props
 */
function ActivityImages({ activityId, onClose, onError, onSaved }) {
  const [images, setImages] = useState(/** @type {GalleryImage[]} */ ([]))
  const [posters, setPosters] = useState({ portrait: '', landscape: '' })

  async function load() {
    if (!activityId) return
    const [gallery, detail] = await Promise.all([
      api(`/api/v1/activities/${activityId}/images/manage`),
      api(`/api/v1/activities/${activityId}/manage`),
    ])
    setImages(Array.isArray(gallery) ? gallery : [])
    setPosters({
      portrait: detail.imagePortrait || '',
      landscape: detail.imageLandscape || '',
    })
  }

  useEffect(() => {
    if (!activityId) return
    let cancelled = false
    Promise.all([
      api(`/api/v1/activities/${activityId}/images/manage`),
      api(`/api/v1/activities/${activityId}/manage`),
    ])
      .then(([gallery, detail]) => {
        if (cancelled) return
        setImages(Array.isArray(gallery) ? gallery : [])
        setPosters({
          portrait: detail.imagePortrait || '',
          landscape: detail.imageLandscape || '',
        })
      })
      .catch(err => {
        if (!cancelled) onError(errorMessage(err))
      })
    return () => {
      cancelled = true
    }
  }, [activityId, onError])

  /**
   * @param {string} path
   * @param {File} file
   * @param {Record<string, string>} [extra]
   */
  async function upload(path, file, extra) {
    const form = new FormData()
    form.append('file', file)
    Object.entries(extra || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== '') form.append(key, value)
    })
    await api(path, { method: 'POST', form })
    await load()
  }

  /**
   * @param {string} label
   * @param {(file: File) => void} onFile
   */
  function fileButton(label, onFile) {
    return (
      <Button component="label" size="small">
        {label}
        <input
          hidden
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={event => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) onFile(file)
          }}
        />
      </Button>
    )
  }

  if (!activityId) return null

  const posterRows = [
    { kind: 'portrait', label: 'Poster dọc', src: posters.portrait },
    { kind: 'landscape', label: 'Poster ngang', src: posters.landscape },
  ]

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Ảnh</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {posterRows.map(row => (
            <Stack
              key={row.kind}
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center' }}
            >
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography>{row.label}</Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {row.src || 'Chưa có ảnh'}
                </Typography>
              </Box>
              {fileButton(row.src ? 'Đổi' : 'Thêm', file =>
                upload(`/api/v1/activities/${activityId}/poster`, file, {
                  kind: row.kind,
                })
                  .then(() => onSaved('Đã lưu poster.'))
                  .catch(err => onError(errorMessage(err)))
              )}
            </Stack>
          ))}
          <Divider />
          <Stack direction="row" sx={{ alignItems: 'center' }}>
            <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
              Ảnh gallery
            </Typography>
            {fileButton('Thêm ảnh', file =>
              upload(`/api/v1/activities/${activityId}/images`, file, {
                sortOrder: String(nextOrder(images)),
              })
                .then(() => onSaved('Đã thêm ảnh.'))
                .catch(err => onError(errorMessage(err)))
            )}
          </Stack>
          {images.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Chưa có ảnh gallery.
            </Typography>
          ) : (
            images.map(image => (
              <Stack
                key={image.id}
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center' }}
              >
                <Typography sx={{ flexGrow: 1 }} noWrap>
                  {image.alt || image.src}
                </Typography>
                <Button
                  size="small"
                  color="error"
                  onClick={() =>
                    api(`/api/v1/activities/${activityId}/images/${image.id}`, {
                      method: 'DELETE',
                    })
                      .then(load)
                      .then(() => onSaved('Đã xóa ảnh.'))
                      .catch(err => onError(errorMessage(err)))
                  }
                >
                  Xóa
                </Button>
              </Stack>
            ))
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  )
}

/**
 * @param {{
 *   activityId: string | null,
 *   onClose: () => void,
 *   onError: (message: string) => void,
 *   onSaved: (message: string) => void,
 * }} props
 */
function ActivityVideos({ activityId, onClose, onError, onSaved }) {
  const [section, setSection] = useState(
    /** @type {VideoSection | null} */ (null)
  )
  const [show, setShow] = useState(false)
  const [mode, setMode] = useState(/** @type {VideoMode | null} */ (null))
  const [partName, setPartName] = useState('')
  const [video, setVideo] = useState({
    title: '',
    url: '',
    episode: '',
    partId: '',
  })

  async function load() {
    if (!activityId) return
    const data = await api(`/api/v1/activities/${activityId}/videos/manage`)
    setSection(data)
    return data
  }

  useEffect(() => {
    if (!activityId) return
    let cancelled = false
    api(`/api/v1/activities/${activityId}/videos/manage`)
      .then(data => {
        if (cancelled) return
        setSection(data)
        setShow(Boolean(data?.hasVideo))
        setMode(null)
      })
      .catch(err => {
        if (!cancelled) onError(errorMessage(err))
      })
    return () => {
      cancelled = true
    }
  }, [activityId, onError])

  /** @param {string | undefined} exceptId */
  function takenCodes(exceptId) {
    return new Set(
      (section?.parts || [])
        .filter(item => item.id !== exceptId)
        .map(item => item.code)
    )
  }

  /** @param {import('react').FormEvent<HTMLFormElement>} event */
  async function savePart(event) {
    event.preventDefault()
    const label = partName.trim()
    const editing = mode && mode.type === 'part-edit' ? mode : null
    const code = codeFromLabel(label, takenCodes(editing?.item.id))
    try {
      if (editing) {
        await api(
          `/api/v1/activities/${activityId}/videos/parts/${editing.item.id}`,
          {
            method: 'PUT',
            body: { label, code },
          }
        )
        onSaved('Đã sửa phần.')
      } else {
        await api(`/api/v1/activities/${activityId}/videos/parts`, {
          method: 'POST',
          body: { label, code, sortOrder: nextOrder(section?.parts) },
        })
        onSaved('Đã thêm phần.')
      }
      setMode(null)
      setPartName('')
      await load()
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  /** @param {import('react').FormEvent<HTMLFormElement>} event */
  async function saveVideo(event) {
    event.preventDefault()
    const editing = mode && mode.type === 'video-edit' ? mode : null
    const body = {
      title: video.title.trim(),
      url: video.url.trim(),
      episode: video.episode === '' ? null : Number(video.episode),
      partId: video.partId || null,
    }
    try {
      if (editing) {
        await api(
          `/api/v1/activities/${activityId}/videos/${editing.item.id}`,
          {
            method: 'PUT',
            body,
          }
        )
        onSaved('Đã sửa video.')
      } else {
        await api(`/api/v1/activities/${activityId}/videos`, {
          method: 'POST',
          body: { ...body, sortOrder: nextOrder(section?.videos) },
        })
        onSaved('Đã thêm video.')
      }
      setMode(null)
      setVideo({ title: '', url: '', episode: '', partId: '' })
      await load()
    } catch (err) {
      onError(errorMessage(err))
    }
  }

  /** @param {VideoPart} item */
  function openPartEdit(item) {
    setMode({ type: 'part-edit', item })
    setPartName(item.label)
  }

  /** @param {ActivityVideo} item */
  function openVideoEdit(item) {
    setMode({ type: 'video-edit', item })
    setVideo({
      title: item.title || '',
      url: item.url || '',
      episode: item.episode == null ? '' : String(item.episode),
      partId: item.partId || '',
    })
  }

  if (!activityId) return null

  const partForm = mode?.type === 'part-add' || mode?.type === 'part-edit'
  const videoForm = mode?.type === 'video-add' || mode?.type === 'video-edit'

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Video</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Stack direction="row" sx={{ alignItems: 'center' }}>
            <Typography sx={{ flexGrow: 1 }}>Hiện video</Typography>
            <Switch
              checked={show}
              onChange={event => setShow(event.target.checked)}
            />
          </Stack>
          {show ? (
            <>
              <Stack direction="row" sx={{ alignItems: 'center' }}>
                <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
                  Danh sách phần
                </Typography>
                <Button
                  size="small"
                  onClick={() => {
                    setMode({ type: 'part-add' })
                    setPartName('')
                  }}
                >
                  Thêm phần
                </Button>
              </Stack>
              {(section?.parts || []).length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Chưa có phần.
                </Typography>
              ) : (
                (section?.parts || []).map(item => (
                  <Stack
                    key={item.id}
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: 'center' }}
                  >
                    <Typography sx={{ flexGrow: 1 }}>{item.label}</Typography>
                    <Button size="small" onClick={() => openPartEdit(item)}>
                      Sửa
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() =>
                        api(
                          `/api/v1/activities/${activityId}/videos/parts/${item.id}`,
                          {
                            method: 'DELETE',
                          }
                        )
                          .then(load)
                          .then(() => onSaved('Đã xóa phần.'))
                          .catch(err => onError(errorMessage(err)))
                      }
                    >
                      Xóa
                    </Button>
                  </Stack>
                ))
              )}
              {partForm ? (
                <Stack
                  component="form"
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1}
                  onSubmit={savePart}
                >
                  <TextField
                    size="small"
                    label="Tên phần"
                    value={partName}
                    onChange={event => setPartName(event.target.value)}
                    helperText="Mã phần tạo tự động từ tên."
                    required
                  />
                  <Button type="submit" variant="contained">
                    Lưu phần
                  </Button>
                  <Button onClick={() => setMode(null)}>Hủy</Button>
                </Stack>
              ) : null}
              <Divider />
              <Stack direction="row" sx={{ alignItems: 'center' }}>
                <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
                  Danh sách video
                </Typography>
                <Button
                  size="small"
                  onClick={() => {
                    setMode({ type: 'video-add' })
                    setVideo({ title: '', url: '', episode: '', partId: '' })
                  }}
                >
                  Thêm video
                </Button>
              </Stack>
              {(section?.videos || []).length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Chưa có video.
                </Typography>
              ) : (
                (section?.videos || []).map(item => (
                  <Stack
                    key={item.id}
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: 'center' }}
                  >
                    <Typography sx={{ flexGrow: 1 }} noWrap>
                      {item.title}
                    </Typography>
                    <Button size="small" onClick={() => openVideoEdit(item)}>
                      Sửa
                    </Button>
                    <Button component="label" size="small">
                      Ảnh riêng
                      <input
                        hidden
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={event => {
                          const file = event.target.files?.[0]
                          event.target.value = ''
                          if (!file) return
                          const form = new FormData()
                          form.append('file', file)
                          api(
                            `/api/v1/activities/${activityId}/videos/${item.id}/thumbnail`,
                            {
                              method: item.thumbnailUrl ? 'PUT' : 'POST',
                              form,
                            }
                          )
                            .then(load)
                            .then(() => onSaved('Đã đổi ảnh video.'))
                            .catch(err => onError(errorMessage(err)))
                        }}
                      />
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() =>
                        api(
                          `/api/v1/activities/${activityId}/videos/${item.id}`,
                          {
                            method: 'DELETE',
                          }
                        )
                          .then(load)
                          .then(() => onSaved('Đã xóa video.'))
                          .catch(err => onError(errorMessage(err)))
                      }
                    >
                      Xóa
                    </Button>
                  </Stack>
                ))
              )}
              {videoForm ? (
                <Stack component="form" spacing={1} onSubmit={saveVideo}>
                  <TextField
                    size="small"
                    label="Tên video"
                    value={video.title}
                    onChange={event =>
                      setVideo({ ...video, title: event.target.value })
                    }
                    required
                  />
                  <TextField
                    size="small"
                    label="Link video"
                    value={video.url}
                    onChange={event =>
                      setVideo({ ...video, url: event.target.value })
                    }
                    required
                  />
                  <TextField
                    size="small"
                    label="Tập"
                    type="number"
                    value={video.episode}
                    onChange={event =>
                      setVideo({ ...video, episode: event.target.value })
                    }
                  />
                  <TextField
                    select
                    size="small"
                    label="Phần"
                    value={video.partId}
                    onChange={event =>
                      setVideo({ ...video, partId: event.target.value })
                    }
                  >
                    <MenuItem value="">Không chia phần</MenuItem>
                    {(section?.parts || []).map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Stack direction="row" spacing={1}>
                    <Button type="submit" variant="contained">
                      Lưu video
                    </Button>
                    <Button onClick={() => setMode(null)}>Hủy</Button>
                  </Stack>
                </Stack>
              ) : null}
            </>
          ) : null}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  )
}
