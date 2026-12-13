import { useEffect, useState } from 'react'
import { fetchPublishedNews } from '@services/public/content'

/**
 * @typedef {object} NewsItem
 * @property {string} id
 * @property {string} source Tên báo / nguồn
 * @property {string} title Tiêu đề bài
 * @property {string} date Ngày đăng — DD/MM/YYYY
 * @property {string} [imageSrc] Ảnh thumbnail (placeholder nếu thiếu)
 * @property {string} [href] Link bài gốc
 */

/** Số tin mỗi trang trên grid */
export const NEWS_PAGE_SIZE = 20

/** Tin đã xuất bản trên database. */
export function usePublishedNews() {
  const [items, setItems] = useState(/** @type {NewsItem[]} */ ([]))

  useEffect(() => {
    let cancelled = false
    fetchPublishedNews()
      .then(list => {
        if (!cancelled) setItems(list)
      })
      .catch(() => {
        if (!cancelled) setItems([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  return items
}

/**
 * @param {number} [page]
 */
export function newsPagePath(page = 1) {
  if (page <= 1) return '/news'
  return `/news/${page}`
}

/**
 * Parse số trang từ hash path `/news` hoặc `/news/2`.
 * @param {string} route
 */
export function parseNewsPage(route) {
  if (!route.startsWith('/news')) return 1
  const rest = route.slice('/news'.length).replace(/^\//, '')
  if (!rest) return 1
  const n = Number(rest.split('/')[0])
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1
}

/** @type {NewsItem[]} */
const NEWS_SEED = [
  {
    id: '1',
    source: 'NGƯỜI LAO ĐỘNG',
    title: 'Lê Khánh trở lại sân khấu sau loạt dự án điện ảnh',
    date: '12/02/2026',
    href: 'https://baovanhoa.vn/giai-tri/le-khanh-tro-lai-san-khau-kich-sau-loat-du-an-dien-anh-204397.html',
  },
  {
    id: '2',
    source: 'THANH NIÊN',
    title:
      'Nữ diễn viên Lê Khánh và hành trình hơn 20 năm gắn bó với nghệ thuật',
    date: '12/07/2023',
    href: '#',
  },
  {
    id: '3',
    source: 'TUỔI TRẺ',
    title: 'Lê Khánh nhận huy chương vàng Liên hoan sân khấu TP.HCM',
    date: '05/06/2024',
    href: '#',
  },
  {
    id: '4',
    source: 'VNEXPRESS',
    title: 'Gặp gỡ Lê Khánh: Diễn viên thực lực của điện ảnh và sân khấu Việt',
    date: '28/03/2023',
    href: '#',
  },
  {
    id: '5',
    source: 'DAN TRI',
    title: 'Lê Khánh chia sẻ về vai diễn Giáng Hương gây tiếng vang',
    date: '15/01/2024',
    href: '#',
  },
  {
    id: '6',
    source: 'TIỀN PHONG',
    title: 'Mai Vàng và những dấu ấn của Lê Khánh trên sân khấu kịch nói',
    date: '02/11/2023',
    href: '#',
  },
  {
    id: '7',
    source: 'LAO ĐỘNG',
    title: 'Lê Khánh: Từ HTV Awards đến giải thưởng điện ảnh quốc gia',
    date: '21/09/2022',
    href: '#',
  },
  {
    id: '8',
    source: 'PHỤ NỮ',
    title: 'Nữ diễn viên Lê Khánh và góc nhìn về nghề diễn viên đương đại',
    date: '08/04/2023',
    href: '#',
  },
  {
    id: '9',
    source: 'SAIGON GIAI PHONG',
    title: 'Đêm sân khấu về khuya: Lê Khánh tỏa sáng trong vở Giáng Hương',
    date: '30/05/2024',
    href: '#',
  },
  {
    id: '10',
    source: 'CAND',
    title: 'Lê Khánh – gương mặt thân quen của khán giả truyền hình Việt Nam',
    date: '17/12/2022',
    href: '#',
  },
  {
    id: '11',
    source: 'NGƯỜI LAO ĐỘNG',
    title: 'Hậu trường làm nghề của diễn viên Lê Khánh',
    date: '03/08/2022',
    href: '#',
  },
  {
    id: '12',
    source: 'THANH NIÊN',
    title: 'Lê Khánh được đề cử giải thưởng sân khấu yêu thích',
    date: '14/02/2023',
    href: '#',
  },
  {
    id: '13',
    source: 'TUỔI TRẺ',
    title: 'Phỏng vấn Lê Khánh về các dự án phim và kịch năm mới',
    date: '09/01/2024',
    href: '#',
  },
  {
    id: '14',
    source: 'VNEXPRESS',
    title: 'Lê Khánh: Diễn xuất chân thực là chìa khóa chinh phục khán giả',
    date: '22/10/2023',
    href: '#',
  },
  {
    id: '15',
    source: 'DAN TRI',
    title: 'Những vai diễn đáng nhớ của Lê Khánh trên màn ảnh rộng',
    date: '11/06/2022',
    href: '#',
  },
]

/** Sample: đủ nhiều bài (id unique) để phân trang 20/trang */
const SAMPLE_TOTAL = 45

/** @type {NewsItem[]} */
export const NEWS_ITEMS = Array.from({ length: SAMPLE_TOTAL }, (_, index) => {
  const seed = NEWS_SEED[index % NEWS_SEED.length]
  const batch = Math.floor(index / NEWS_SEED.length)
  return {
    ...seed,
    id: String(index + 1),
    title: batch === 0 ? seed.title : `${seed.title} (${batch + 1})`,
  }
})

/**
 * @param {string} date DD/MM/YYYY
 */
export function parseNewsDate(date) {
  const [d, m, y] = date.split('/').map(Number)
  if (!d || !m || !y) return 0
  return Date.UTC(y, m - 1, d)
}

/**
 * @param {NewsItem[]} items
 * @param {string} query
 * @param {'desc' | 'asc' | 'az' | 'za'} sort
 */
export function filterAndSortNews(items, query, sort) {
  const q = query.trim().toLowerCase()
  let list = q
    ? items.filter(
        item =>
          item.title.toLowerCase().includes(q) ||
          item.source.toLowerCase().includes(q)
      )
    : [...items]

  list.sort((a, b) => {
    if (sort === 'az') return a.title.localeCompare(b.title, 'vi')
    if (sort === 'za') return b.title.localeCompare(a.title, 'vi')
    const da = parseNewsDate(a.date)
    const db = parseNewsDate(b.date)
    return sort === 'asc' ? da - db : db - da
  })

  return list
}

/**
 * @param {number} page 1-based
 * @param {number} [pageSize]
 * @param {{ query?: string, sort?: 'desc' | 'asc' | 'az' | 'za', items?: NewsItem[] }} [opts]
 * @returns {{ items: NewsItem[], totalPages: number, page: number }}
 */
export function getNewsPage(
  page = 1,
  pageSize = NEWS_PAGE_SIZE,
  { query = '', sort = 'desc', items = NEWS_ITEMS } = {}
) {
  const list = filterAndSortNews(items, query, sort)
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  return {
    items: list.slice(start, start + pageSize),
    totalPages,
    page: safePage,
  }
}
