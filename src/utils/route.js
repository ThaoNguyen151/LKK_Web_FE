import { ROUTES } from './constants'

/** Đường dẫn hiện tại, không có dấu #. Link cũ dạng `#/trang` được đổi sang `/trang`. */
export function readRoute() {
  const { pathname, hash } = window.location
  if ((pathname === '/' || pathname === '') && hash.startsWith('#/')) {
    const next = hash.slice(1).split('?')[0]
    window.history.replaceState(null, '', next)
    return next.replace(/\/$/, '') || ROUTES.HOME
  }
  return pathname.replace(/\/$/, '') || ROUTES.HOME
}

/**
 * @param {string} path
 * @param {boolean} [replace]
 */
export function navigate(path, replace = false) {
  const next = path.startsWith('/') ? path : `/${path}`
  if (window.location.pathname === next) return
  if (replace) window.history.replaceState(null, '', next)
  else window.history.pushState(null, '', next)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

/** Click vào link nội bộ thì đổi trang không tải lại, và không thêm dấu #. */
export function installAppLinks() {
  const onClick = /** @param {MouseEvent} event */ event => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }
    const target = event.target
    if (!(target instanceof Element)) return
    const anchor = target.closest('a')
    if (
      !anchor ||
      anchor.target === '_blank' ||
      anchor.hasAttribute('download')
    )
      return
    const href = anchor.getAttribute('href')
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:')
    ) {
      return
    }
    const url = new URL(href, window.location.origin)
    if (url.origin !== window.location.origin) return
    event.preventDefault()
    navigate(url.pathname + url.search)
  }
  document.addEventListener('click', onClick)
  return () => document.removeEventListener('click', onClick)
}
