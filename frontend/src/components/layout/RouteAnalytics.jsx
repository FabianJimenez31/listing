import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { trackPageView } from '../../lib/analytics'

// Back-office shells (agents and admins) are staff-only; counting them would
// inflate the public traffic numbers with internal usage.
const INTERNAL_PREFIXES = ['/admin', '/agente']

const isInternal = (pathname) =>
  INTERNAL_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))

/**
 * Sends one virtual page_view to Google Tag Manager per route change.
 *
 * Keyed on `pathname` + `search` so filter changes (?ciudad=…) count as their
 * own page, matching how the site treats them as shareable URLs. The hash is
 * ignored on purpose: in-page anchors are not navigations.
 *
 * The push is deferred one macrotask because react-helmet commits the new
 * <title> after this effect runs; reading document.title synchronously would
 * report the previous page's title.
 */
export default function RouteAnalytics() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    if (isInternal(pathname)) return undefined
    const id = window.setTimeout(() => trackPageView(pathname, search), 0)
    return () => window.clearTimeout(id)
  }, [pathname, search])

  return null
}
