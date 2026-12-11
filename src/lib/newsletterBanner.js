export const NEWSLETTER_BANNER_KEY = 'wenovat-newsletter-banner-dismissed-at'
export const NEWSLETTER_BANNER_DURATION = 10 * 24 * 60 * 60 * 1000

export function shouldShowNewsletterBanner(path, storage, now = Date.now()) {
  if (path === '/newsletter') return false
  try {
    const dismissedAt = Number(storage?.getItem(NEWSLETTER_BANNER_KEY))
    return !dismissedAt || dismissedAt > now || now - dismissedAt >= NEWSLETTER_BANNER_DURATION
  } catch {
    return true
  }
}

export function dismissNewsletterBanner(storage, now = Date.now()) {
  try {
    storage?.setItem(NEWSLETTER_BANNER_KEY, String(now))
  } catch {
    // The banner remains dismissible even when local storage is unavailable.
  }
}
