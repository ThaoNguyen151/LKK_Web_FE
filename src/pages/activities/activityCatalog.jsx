import { useEffect, useState } from 'react'
import iconSK from '@assets/images/activity/iconSK.png'
import iconPA from '@assets/images/activity/iconPA.png'
import iconGS from '@assets/images/activity/iconGS.png'
import iconHDK from '@assets/images/activity/iconHDK.png'
import { fetchActivityCatalog } from '@services/public/content'
import { CatalogContext, EMPTY_CATALOG } from './catalogContext'

/** @type {Record<string, string>} */
const CATEGORY_ICONS = {
  'san-khau': iconSK,
  phim: iconPA,
  'phim-anh': iconPA,
  gameshow: iconGS,
  khac: iconHDK,
}

/**
 * @param {{ children: import('react').ReactNode }} props
 */
export function ActivityCatalogProvider({ children }) {
  const [catalog, setCatalog] = useState(EMPTY_CATALOG)

  useEffect(() => {
    let cancelled = false
    fetchActivityCatalog()
      .then(data => {
        if (cancelled) return
        setCatalog({
          categories: data.categories.map(category => ({
            ...category,
            icon: CATEGORY_ICONS[category.id] || iconHDK,
          })),
          items: data.items,
          ready: true,
        })
      })
      .catch(() => {
        if (!cancelled) setCatalog({ categories: [], items: [], ready: true })
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <CatalogContext.Provider value={catalog}>
      {children}
    </CatalogContext.Provider>
  )
}
