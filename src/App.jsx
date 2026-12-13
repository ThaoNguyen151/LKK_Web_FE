import { useEffect, useState } from 'react'
import { Home, Awards, News, Library, Activities, Contact, Admin } from '@pages'
import { ROUTES, installAppLinks, readRoute } from '@utils'

function useRoute() {
  const [route, setRoute] = useState(readRoute)

  useEffect(() => {
    const onPop = () => setRoute(readRoute())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => installAppLinks(), [])

  return route
}

function App() {
  const route = useRoute()

  if (route === ROUTES.ADMIN || route.startsWith(`${ROUTES.ADMIN}/`)) {
    return <Admin route={route} />
  }

  if (route === ROUTES.NEWS || route.startsWith(`${ROUTES.NEWS}/`)) {
    return <News route={route} />
  }

  if (route === ROUTES.LIBRARY) {
    return <Library />
  }

  if (route === ROUTES.AWARDS || route.startsWith(`${ROUTES.AWARDS}/`)) {
    return <Awards route={route} />
  }

  if (
    route === ROUTES.ACTIVITIES ||
    route.startsWith(`${ROUTES.ACTIVITIES}/`)
  ) {
    return <Activities route={route} />
  }

  if (route === ROUTES.CONTACT || route.startsWith(`${ROUTES.CONTACT}/`)) {
    return <Contact />
  }

  return <Home />
}

export default App
