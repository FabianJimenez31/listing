/**
 * Google Tag Manager bridge.
 *
 * The container itself loads from index.html. This module only shapes the
 * payload it receives: react-router navigations never reload the page, so GTM
 * would only ever count the first entry — RouteAnalytics pushes an explicit
 * virtual page_view on every route change instead.
 */

// Defensive: dataLayer is created by the snippet in index.html, but early calls
// (or tests) must not crash if it is missing.
function layer() {
  window.dataLayer = window.dataLayer || []
  return window.dataLayer
}

/**
 * Pushes a virtual pageview for the current route.
 *
 * `page_title` is read at call time because react-helmet commits the new
 * <title> from inside the page component, after the router already navigated.
 */
export function trackPageView(pathname, search = '') {
  layer().push({
    event: 'page_view',
    page_path: `${pathname}${search}`,
    page_location: window.location.href,
    page_title: document.title,
  })
  trackMetaPixel('PageView')
}

/**
 * Meta Pixel bridge. `fbq` is defined by the snippet in index.html; guarded so
 * ad blockers (which stub or drop it) never break the app.
 */
export function trackMetaPixel(event, params) {
  if (typeof window.fbq !== 'function') return
  if (params) window.fbq('track', event, params)
  else window.fbq('track', event)
}

/**
 * Marks a non-navigation interaction (lead form sent, WhatsApp click, phone
 * revealed…) so campaigns can measure it without inventing a fake page.
 */
export function trackEvent(event, params = {}) {
  layer().push({ event, ...params })
}
