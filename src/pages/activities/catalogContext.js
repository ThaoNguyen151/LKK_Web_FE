import { createContext, useContext, useEffect, useState } from 'react'
import { navigate } from '@utils'
import { fetchActivityDetail } from '@services/public/content'
import { activityDetailPath } from './activityData'

/** @typedef {import('./activityData').ActivityCategory & { tabs: Array<import('./activityData').ActivityTab & { fields?: import('./activityData').ActivityInfoField[] }> }} CatalogCategory */

export const EMPTY_CATALOG = {
  /** @type {CatalogCategory[]} */
  categories: [],
  /** @type {import('./activityData').ActivityItem[]} */
  items: [],
  ready: false,
}

export const CatalogContext = createContext(EMPTY_CATALOG)

export function useActivityCatalog() {
  return useContext(CatalogContext)
}

/**
 * `key` là slug trên đường dẫn, hoặc id cũ dạng GUID.
 * @param {string} key
 */
export function useActivityDetail(key) {
  const { categories, items, ready } = useActivityCatalog()
  const resolvedId =
    items.find(item => item.slug === key || item.id === key)?.id || ''
  const [state, setState] = useState({
    forId: '',
    /** @type {import('./activityData').ActivityItem | null} */
    item: null,
  })

  useEffect(() => {
    if (!ready || !resolvedId) return undefined
    let cancelled = false
    fetchActivityDetail(resolvedId, categories)
      .then(item => {
        if (!cancelled) setState({ forId: key, item })
      })
      .catch(() => {
        if (!cancelled) setState({ forId: key, item: null })
      })
    return () => {
      cancelled = true
    }
  }, [key, resolvedId, ready, categories])

  useEffect(() => {
    if (state.forId !== key || !state.item) return
    const next = activityDetailPath(
      state.item.categoryId,
      state.item.tabId,
      state.item.slug || state.item.id
    )
    if (window.location.pathname.replace(/\/$/, '') !== next) {
      navigate(next, true)
    }
  }, [key, state])

  if (!ready) return { item: null, status: 'loading' }
  if (!resolvedId) return { item: null, status: 'missing' }
  if (state.forId !== key) return { item: null, status: 'loading' }
  return { item: state.item, status: state.item ? 'ready' : 'missing' }
}
