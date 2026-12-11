import assert from 'node:assert/strict'
import test from 'node:test'
import { newsletterApiUrl, pendingConfirmationError, subscribeNewsletter, unsubscribeNewsletter, validateNewsletter } from '../src/lib/newsletter.js'
import { readFile } from 'node:fs/promises'
import {
  dismissNewsletterBanner,
  NEWSLETTER_BANNER_DURATION,
  NEWSLETTER_BANNER_KEY,
  shouldShowNewsletterBanner,
} from '../src/lib/newsletterBanner.js'

test('requires a valid email and explicit consent', () => {
  assert.match(validateNewsletter('invalid', true), /adresse e-mail valide/)
  assert.match(validateNewsletter('lecteur@example.com', false), /Acceptez/)
  assert.equal(validateNewsletter(' lecteur@example.com ', true), '')
})

function reply(status, body) {
  return { status, json: async () => body }
}

test('uses the public endpoint and rejects invalid subscription input before sending', async () => {
  assert.equal(newsletterApiUrl, 'https://z19bdmx6s3.execute-api.eu-west-3.amazonaws.com/newsletter/subscription')
  let calls = 0
  const send = async () => { calls += 1 }
  await assert.rejects(subscribeNewsletter('invalid', true, { url: '/subscribe', send }), /valide/)
  await assert.rejects(subscribeNewsletter('lecteur@example.com', false, { url: '/subscribe', send }), /Acceptez/)
  assert.equal(calls, 0)
})

test('posts a trimmed address and distinguishes confirmation pending from an already processed request', async () => {
  const calls = []
  const send = async (...args) => { calls.push(args); return reply(201, { message: 'Demande enregistrée : vérifiez votre boîte mail' }) }
  assert.equal(await subscribeNewsletter(' lecteur@example.com ', true, { url: '/subscribe', send }), 'confirmation_pending')
  assert.equal(calls[0][0], '/subscribe')
  assert.equal(calls[0][1].method, 'POST')
  assert.equal(calls[0][1].headers['Content-Type'], 'application/json')
  assert.deepEqual(JSON.parse(calls[0][1].body), { email: 'lecteur@example.com', consent: true })
  assert.equal(await subscribeNewsletter('lecteur@example.com', true, {
    send: async () => reply(200, { message: 'Demande déjà traitée' }),
  }), 'already_processed')
})

test('does not confirm or retry a pending request when confirmation delivery fails', async () => {
  for (const status of [502, 503]) {
    let calls = 0
    await assert.rejects(subscribeNewsletter('lecteur@example.com', true, {
      send: async () => {
        calls += 1
        return reply(status, { error: 'CONFIRMATION_EMAIL_REJECTED', subscription_status: 'pending' })
      },
    }), (error) => error.message === pendingConfirmationError && !error.message.includes('CONFIRMATION_EMAIL_REJECTED'))
    assert.equal(calls, 1)
  }
})

test('surfaces validation and service errors without exposing backend internals', async () => {
  for (const [status, body, message] of [
    [400, { message: 'Requête invalide' }, /Requête invalide/],
    [502, { error: 'SUBSCRIPTION_STORAGE_FAILED' }, /momentanément indisponible/],
    [503, { error: 'SUBSCRIPTION_STORAGE_FAILED' }, /momentanément indisponible/],
    [503, { subscription_status: 'active' }, /momentanément indisponible/],
    [201, { status: 'confirmation_pending' }, /momentanément indisponible/],
    [201, { message: 'Inscription enregistrée' }, /momentanément indisponible/],
    [200, { message: 'Autre réponse' }, /momentanément indisponible/],
  ]) {
    await assert.rejects(subscribeNewsletter('lecteur@example.com', true, {
      send: async () => reply(status, body),
    }), message)
  }
  await assert.rejects(subscribeNewsletter('lecteur@example.com', true, {
    send: async () => ({ status: 201, json: async () => { throw Error('bad json') } }),
  }), /momentanément indisponible/)
  await assert.rejects(subscribeNewsletter('lecteur@example.com', true, {
    send: async () => { throw new TypeError('Failed to fetch') },
  }), /Impossible de contacter/)
  await assert.rejects(subscribeNewsletter('lecteur@example.com', true, {
    send: async () => { throw Object.assign(new Error('aborted'), { name: 'AbortError' }) },
  }), /délai de réponse/)
})

test('form displays the confirmation instruction and keeps pending delivery failures terminal', async () => {
  const form = await readFile(new URL('../src/components/NewsletterForm.vue', import.meta.url), 'utf8')
  assert.match(form, /'Vérifiez votre boîte mail pour confirmer votre inscription'/)
  assert.match(form, /'Votre demande a déjà été traitée\.'/)
  assert.match(form, /if \(error\.value === pendingConfirmationError\) outcome\.value = 'confirmation_email_failed'/)
  assert.match(form, /if \(submitting\.value \|\| outcome\.value\) return/)
  assert.match(form, /:role="outcome === 'confirmation_email_failed' \? 'alert' : 'status'"/)
  assert.doesNotMatch(form, /Inscription enregistrée\./)
})

test('unsubscribes only with an email and token, accepting idempotent success', async () => {
  let calls = 0
  const send = async (_url, options) => {
    calls += 1
    assert.deepEqual(JSON.parse(options.body), { email: 'lecteur@example.com', consent: false, token: 'secret-token' })
    return reply(200, { message: 'Désinscription enregistrée' })
  }
  await assert.rejects(unsubscribeNewsletter('lecteur@example.com', '', { send }), /invalide/)
  await assert.rejects(unsubscribeNewsletter('invalid', 'secret-token', { send }), /valide/)
  assert.equal(calls, 0)
  assert.equal(await unsubscribeNewsletter(' lecteur@example.com ', 'secret-token', { send }), 'unsubscribed')
  assert.equal(calls, 1)
})

test('unsubscription rejects invalid token matches, failures and malformed success', async () => {
  for (const [status, body, message] of [
    [400, { message: 'Requête invalide' }, /non correspondante/],
    [503, { error: 'SUBSCRIPTION_STORAGE_FAILED' }, /momentanément indisponible/],
    [200, { message: 'Autre réponse' }, /momentanément indisponible/],
  ]) {
    await assert.rejects(unsubscribeNewsletter('lecteur@example.com', 'secret-token', {
      send: async () => reply(status, body),
    }), message)
  }
})

test('banner excludes newsletter and remembers a dismissal for ten days', () => {
  const entries = new Map()
  const storage = {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  }
  const now = 1_000_000
  assert.equal(shouldShowNewsletterBanner('/', storage, now), true)
  dismissNewsletterBanner(storage, now)
  assert.equal(entries.get(NEWSLETTER_BANNER_KEY), String(now))
  assert.equal(shouldShowNewsletterBanner('/', storage, now + NEWSLETTER_BANNER_DURATION - 1), false)
  assert.equal(shouldShowNewsletterBanner('/', storage, now + NEWSLETTER_BANNER_DURATION), true)
  assert.equal(shouldShowNewsletterBanner('/newsletter', storage, now + NEWSLETTER_BANNER_DURATION), false)
  assert.equal(shouldShowNewsletterBanner('/', { getItem: () => { throw Error('blocked') } }, now), true)
})
