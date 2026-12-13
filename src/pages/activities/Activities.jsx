import { useBreakpoint } from '@hooks'
import { ROUTES } from '@utils'
import { ActivityCatalogProvider } from './activityCatalog.jsx'
import { ActivitiesDesktop } from './ActivitiesPage'
import { ActivitiesResponsive } from './ActivitiesResponsive'

/**
 * Entry — desktop canvas / mobile responsive (đồng bộ News, Library, Contact).
 * @param {object} props
 * @param {string} [props.route]
 */
export function Activities({ route = ROUTES.ACTIVITIES }) {
  const { isCanvasLayout } = useBreakpoint()

  const page = isCanvasLayout ? (
    <ActivitiesDesktop route={route} />
  ) : (
    <ActivitiesResponsive route={route} />
  )

  return <ActivityCatalogProvider>{page}</ActivityCatalogProvider>
}
