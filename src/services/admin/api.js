import { navigate } from '@utils'
import { getAdminSession, logoutAdmin } from './authStore'

export const API_ROOT = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5005'
).replace(/\/$/, '')

/**
 * @param {string} path
 * @param {{ method?: string, body?: object, form?: FormData, auth?: boolean }} [options]
 */
export async function api(path, options = {}) {
  const headers = {}
  if (options.auth !== false) {
    const token = getAdminSession()?.accessToken
    if (token) headers.Authorization = `Bearer ${token}`
  }
  /** @type {RequestInit} */
  const init = { method: options.method || 'GET', headers }
  if (options.form) {
    init.body = options.form
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(options.body)
  }

  const response = await fetch(`${API_ROOT}${path}`, init)
  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { error: text }
    }
  }
  if (response.status === 401 && options.auth !== false) {
    logoutAdmin()
    navigate('/admin/login', true)
  }
  if (!response.ok) {
    const message = data?.error || data?.message || `Lỗi ${response.status}`
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  return data
}
