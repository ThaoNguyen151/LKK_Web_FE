import { API_ROOT } from '@services/admin/api'

/**
 * @param {string} path
 */
async function publicGet(path) {
  const response = await fetch(`${API_ROOT}${path}`)
  if (!response.ok) throw new Error(`API ${response.status}`)
  return response.json()
}

/**
 * @param {any} row
 * @returns {import('@pages/news/newsData').NewsItem}
 */
function mapNews(row) {
  return {
    id: String(row.id),
    source: row.source || '',
    title: row.title || '',
    date: row.date || '',
    imageSrc: row.imageSrc || '',
    href: row.href || '',
  }
}

/** @returns {Promise<import('@pages/news/newsData').NewsItem[]>} */
export async function fetchPublishedNews() {
  /** @type {import('@pages/news/newsData').NewsItem[]} */
  const items = []
  let page = 1
  let totalPages = 1
  do {
    const data = await publicGet(
      `/api/v1/news?page=${page}&pageSize=50&sort=desc`
    )
    const rows = Array.isArray(data?.items) ? data.items : []
    items.push(...rows.map(mapNews))
    totalPages = Number(data?.totalPages) || 1
    page += 1
  } while (page <= totalPages)
  return items
}

/** @returns {Promise<import('@pages/library/libraryData').LibraryImage[]>} */
export async function fetchPublishedLibrary() {
  const data = await publicGet('/api/v1/library')
  const rows = Array.isArray(data) ? data : []
  return rows
    .map(row => ({
      id: String(row.id),
      src: String(row.src || ''),
      alt: row.alt ? String(row.alt) : 'Lê Khánh',
    }))
    .filter(item => item.src)
}

/** @param {any[]} rows */
export function mapActivityCategories(rows) {
  return rows.map(row => ({
    id: String(row.id),
    label: String(row.label || ''),
    breadcrumb: String(row.label || ''),
    icon: '',
    tabs: /** @type {any[]} */ (Array.isArray(row.tags) ? row.tags : []).map(
      tag => ({
        id: String(tag.id),
        label: String(tag.label || ''),
        fields: /** @type {any[]} */ (
          Array.isArray(tag.fields) ? tag.fields : []
        ).map(field => ({
          key: String(field.key),
          label: String(field.label || ''),
          primary: Boolean(field.isPrimary),
        })),
      })
    ),
  }))
}

/**
 * Giá trị mẫu "string" từ form trống không phải nội dung thật.
 * @param {unknown} value
 */
function displayText(value) {
  const text = String(value ?? '').trim()
  if (!text || text.toLowerCase() === 'string') return ''
  return text
}

/**
 * Dòng vai diễn / vai trò trên thẻ: nhãn trường chính vẫn hiện,
 * thiếu dữ liệu thì ghi Đang cập nhật.
 * @param {any} row
 * @param {Array<{ id: string, tabs: Array<{ id: string, fields?: Array<{ key: string, label: string, primary?: boolean }> }> }>} categories
 */
function roleSubtitle(row, categories) {
  const category = categories.find(
    item => item.id === String(row.categoryId || '')
  )
  const tag = category?.tabs?.find(item => item.id === String(row.tabId || ''))
  const primary = (tag?.fields || []).find(field => field.primary)
  const attrs = row.attrs && typeof row.attrs === 'object' ? row.attrs : {}
  if (!primary) {
    return displayText(row.subtitle) || 'Đang cập nhật'
  }
  const value = displayText(attrs[primary.key])
  return `${primary.label}: ${value || 'Đang cập nhật'}`
}

/**
 * @param {any} row
 * @param {Array<{ id: string, tabs: Array<{ id: string, fields?: Array<{ key: string, label: string, primary?: boolean }> }> }>} [categories]
 * @returns {import('@pages/activities/activityData').ActivityItem}
 */
export function mapActivityListItem(row, categories = []) {
  const attrs = row.attrs && typeof row.attrs === 'object' ? row.attrs : {}
  return {
    id: String(row.id),
    slug: String(row.slug || ''),
    categoryId: String(row.categoryId || ''),
    tabId: String(row.tabId || ''),
    badge: row.badge || '',
    year: row.year || '',
    title: row.title || '',
    subtitle: roleSubtitle(row, categories),
    imagePortrait: row.imagePortrait || '',
    imageLandscape: row.imageLandscape || '',
    info: /** @type {Record<string, string>} */ (attrs),
  }
}

export async function fetchActivityCatalog() {
  const [taxonomy, rows] = await Promise.all([
    publicGet('/api/v1/activities/lookups'),
    publicGet('/api/v1/activities'),
  ])
  const categories = mapActivityCategories(
    Array.isArray(taxonomy) ? taxonomy : []
  )
  const list = Array.isArray(rows) ? rows : []
  return {
    categories,
    items: list.map(row => mapActivityListItem(row, categories)),
  }
}

/**
 * @param {string} id
 * @param {Array<{ id: string, tabs: Array<{ id: string, fields?: import('@pages/activities/activityData').ActivityInfoField[] }> }>} categories
 * @returns {Promise<import('@pages/activities/activityData').ActivityItem | null>}
 */
export async function fetchActivityDetail(id, categories) {
  const [detailResult, videoResult] = await Promise.all([
    publicGet(`/api/v1/activities/${id}`),
    publicGet(`/api/v1/activities/${id}/videos`).catch(() => null),
  ])
  if (!detailResult?.id) return null

  const category = categories.find(item => item.id === detailResult.categoryId)
  const tag = category?.tabs.find(item => item.id === detailResult.tabId)
  const gallery = /** @type {any[]} */ (
    Array.isArray(detailResult.images) ? detailResult.images : []
  )
  const parts = /** @type {any[]} */ (
    Array.isArray(videoResult?.parts) ? videoResult.parts : []
  )
  const videos = /** @type {any[]} */ (
    Array.isArray(videoResult?.videos) ? videoResult.videos : []
  )
  /** @type {('info' | 'images' | 'video')[]} */
  const detailTabs = videoResult?.hasVideo
    ? ['info', 'images', 'video']
    : ['info', 'images']

  return {
    id: String(detailResult.id),
    slug: String(detailResult.slug || ''),
    categoryId: String(detailResult.categoryId || ''),
    tabId: String(detailResult.tabId || ''),
    badge: detailResult.badge || '',
    year: detailResult.year || '',
    title: detailResult.title || '',
    subtitle: detailResult.subtitle || '',
    description: detailResult.description || '',
    imagePortrait: detailResult.imagePortrait || '',
    imageLandscape: detailResult.imageLandscape || '',
    info: detailResult.attrs || {},
    infoFields: tag?.fields || [],
    images: gallery.map(image => String(image.src || '')).filter(Boolean),
    videoParts: parts.map(part => ({
      id: String(part.id),
      label: String(part.label || ''),
    })),
    videos: videos.map(video => ({
      id: String(video.id),
      title: String(video.title || ''),
      url: String(video.url || ''),
      partId: video.partId ? String(video.partId) : undefined,
      episode: video.episode == null ? undefined : Number(video.episode),
    })),
    detailTabs,
  }
}
