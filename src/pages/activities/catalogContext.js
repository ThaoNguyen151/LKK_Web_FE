import { createContext, useContext, useEffect, useState } from 'react'
import { fetchActivityDetail } from '@services/public/content'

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
 * @param {string} itemId
 */
export function useActivityDetail(itemId) {
  const { categories } = useActivityCatalog()
  const [state, setState] = useState({
    forId: '',
    /** @type {import('./activityData').ActivityItem | null} */
    item: null,
    missing: false,
  })

  useEffect(() => {
    let cancelled = false
    fetchActivityDetail(itemId, categories)
      .then(item => {
        if (!cancelled) setState({ forId: itemId, item, missing: !item })
      })
      .catch(() => {
        if (!cancelled) setState({ forId: itemId, item: null, missing: true })
      })
    return () => {
      cancelled = true
    }
  }, [itemId, categories])

  if (state.forId !== itemId) return { item: null, status: 'loading' }
  return { item: state.item, status: state.missing ? 'missing' : 'ready' }
}
