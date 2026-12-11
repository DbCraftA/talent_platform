export const newsletterApiUrl = import.meta.env?.VITE_NEWSLETTER_API_URL?.trim()
  || 'https://z19bdmx6s3.execute-api.eu-west-3.amazonaws.com/newsletter/subscription'

const serviceError = 'Le service est momentanément indisponible. Réessayez plus tard.'
const networkError = 'Impossible de contacter le service. Vérifiez votre connexion et réessayez.'
export const pendingConfirmationError = 'Votre demande a été créée, mais l’envoi de l’e-mail de confirmation a échoué. Votre inscription n’est pas confirmée ; ne renvoyez pas le formulaire.'

export function validateNewsletter(email, consent) {
  const address = email.trim()
  if (!address || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
    return 'Saisissez une adresse e-mail valide.'
  }
  if (!consent) {
    return 'Acceptez de recevoir la newsletter avant de vous inscrire.'
  }
  return ''
}

async function postSubscription(url, payload, { send = fetch, timeoutMs = 30000 } = {}) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await send(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    const body = await response.json().catch(() => null)
    return { status: response.status, body }
  } catch (cause) {
    throw new Error(cause?.name === 'AbortError' ? 'Le délai de réponse est dépassé. Réessayez.' : networkError)
  } finally {
    clearTimeout(timeout)
  }
}

export async function subscribeNewsletter(email, consent, { url = newsletterApiUrl, send, timeoutMs } = {}) {
  const validationError = validateNewsletter(email, consent)
  if (validationError) throw new Error(validationError)

  const { status, body } = await postSubscription(url, { email: email.trim(), consent: true }, { send, timeoutMs })
  if (status === 201 && body?.message === 'Demande enregistrée : vérifiez votre boîte mail') return 'confirmation_pending'
  if (status === 200 && body?.message === 'Demande déjà traitée') return 'already_processed'
  if (status === 400) throw new Error('Requête invalide. Vérifiez votre adresse e-mail et réessayez.')
  if ((status === 502 || status === 503) && body?.subscription_status === 'pending') {
    throw new Error(pendingConfirmationError)
  }
  throw new Error(serviceError)
}

export async function unsubscribeNewsletter(email, token, { url = newsletterApiUrl, send, timeoutMs } = {}) {
  if (typeof token !== 'string' || !token.trim()) throw new Error('Ce lien de désinscription est invalide.')
  if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new Error('Saisissez une adresse e-mail valide.')
  }

  const { status, body } = await postSubscription(url, { email: email.trim(), consent: false, token }, { send, timeoutMs })
  if (status === 200 && body?.message === 'Désinscription enregistrée') return 'unsubscribed'
  if (status === 400) throw new Error('Lien invalide ou expiré, ou adresse e-mail non correspondante.')
  throw new Error(serviceError)
}
