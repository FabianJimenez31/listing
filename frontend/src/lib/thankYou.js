export const THANK_YOU_PATH = '/gracias'

const TRACKING_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
  'fbclid',
  'msclkid',
  'ttclid',
]

export function collectUtm(search = '') {
  const params = new URLSearchParams(search)
  const collected = {}

  for (const key of TRACKING_KEYS) {
    const value = params.get(key)
    if (value) collected[key] = value
  }

  return Object.keys(collected).length ? collected : null
}

export function thankYouLocation(search = '') {
  const collected = collectUtm(search)
  return {
    pathname: THANK_YOU_PATH,
    search: collected ? new URLSearchParams(collected).toString() : '',
  }
}
