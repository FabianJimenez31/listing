import test from 'node:test'
import assert from 'node:assert/strict'

import { collectUtm, thankYouLocation, THANK_YOU_PATH } from './thankYou.js'

test('collectUtm keeps only whitelisted campaign parameters', () => {
  assert.deepEqual(
    collectUtm('?utm_source=google&utm_campaign=verano&gclid=abc123&page=3&foo=bar'),
    { utm_source: 'google', utm_campaign: 'verano', gclid: 'abc123' },
  )
})

test('collectUtm returns null when there are no campaign parameters', () => {
  assert.equal(collectUtm(''), null)
  assert.equal(collectUtm('?page=3&foo=bar'), null)
  assert.equal(collectUtm('?utm_source='), null)
})

test('thankYouLocation builds /gracias with only campaign parameters', () => {
  assert.deepEqual(
    thankYouLocation('?utm_medium=cpc&utm_campaign=test&foo=bar'),
    { pathname: THANK_YOU_PATH, search: 'utm_medium=cpc&utm_campaign=test' },
  )
  assert.deepEqual(thankYouLocation('?foo=bar'), { pathname: THANK_YOU_PATH, search: '' })
})
