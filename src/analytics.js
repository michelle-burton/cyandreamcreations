import './analytics.css'

const id = 'G-MXCPBQFCFR'
const preference = 'cyan-analytics'
const path = location.pathname.replace(/\/$/, '') || '/'
const production = import.meta.env.PROD && ['www.cyandreamcreations.com', 'cyandreamcreations.com'].includes(location.hostname)
const query = new URLSearchParams(location.search)
const eligible = production && ['/', '/oracle', '/shop'].includes(path)
  && !query.has('newsletter-confirm') && !query.has('newsletter')
  && (path !== '/' || ['', '#top', '#oracle', '#houses'].includes(location.hash))
let loaded = false
let allowed = false

function gtag() {
  window.dataLayer.push(arguments)
}

function track(name) {
  if (allowed && location.hash !== '#shipping-admin') gtag('event', name)
}

// Only send fixed event names. The question, cards and reading stay out of Analytics.
export const housesViewed = () => track('four_houses_view')
export const readingCompleted = () => track('oracle_reading_complete')

function enable() {
  if (allowed || !eligible || location.hash === '#shipping-admin') return
  window['ga-disable-' + id] = false
  allowed = true
  if (loaded) return
  loaded = true
  window.dataLayer = window.dataLayer || []
  gtag('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
  })
  gtag('js', new Date())
  gtag('config', id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: location.origin + path,
    page_referrer: /^https?:/.test(document.referrer) ? new URL(document.referrer).origin : '',
    page_title: document.title,
  })
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
  document.head.append(script)
  if (document.body.dataset.state === 'reveal') housesViewed()
}

function disable() {
  allowed = false
  window['ga-disable-' + id] = true
  for (const name of ['_ga', '_ga_' + id.slice(2)]) {
    for (const domain of ['', '; Domain=cyandreamcreations.com']) {
      document.cookie = name + '=; Max-Age=0; Path=/' + domain
    }
  }
}

function savedChoice() {
  try { return localStorage.getItem(preference) } catch { return null }
}

export function analyticsPreferences() {
  if (!eligible || location.hash === '#shipping-admin') return
  const existing = document.querySelector('.analytics-choice')
  if (existing) return existing.focus()
  const bar = document.createElement('aside')
  bar.className = 'analytics-choice'
  bar.tabIndex = -1
  bar.setAttribute('aria-label', 'Analytics preferences')
  bar.innerHTML = `<span>Allow Google Analytics cookies to count visits and completed readings?
    <a href="/shop#privacy">Privacy</a></span>
    <div><button type="button" value="decline">Decline</button>
    <button type="button" value="allow">Allow</button></div>`
  bar.onclick = event => {
    if (event.target.tagName !== 'BUTTON') return
    const choice = event.target.value
    try { localStorage.setItem(preference, choice) } catch { /* Session only. */ }
    bar.remove()
    window.dispatchEvent(new Event('resize'))
    if (choice === 'allow') enable()
    else disable()
  }
  document.body.prepend(bar)
  if (window.scrollY) bar.focus()
}

if (eligible) {
  const choice = savedChoice()
  if (choice === 'allow') enable()
  else if (choice !== 'decline') analyticsPreferences()
  window.addEventListener('storage', event => {
    if (event.key === preference && event.newValue !== 'allow') disable()
  })
  window.addEventListener('hashchange', () => {
    if (location.hash === '#shipping-admin') window['ga-disable-' + id] = true
    else if (allowed) window['ga-disable-' + id] = false
  })
}
