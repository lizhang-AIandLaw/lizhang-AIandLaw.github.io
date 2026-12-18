import { useEffect } from 'react'

const endpoint = import.meta.env.VITE_VISITS_ORIGIN
const pages = new Map([['/', 'home'], ['/publications', 'publications'], ['/experience', 'experience']])

export function usePageViews(pathname: string) {
  useEffect(() => {
    const page = pages.get(pathname.replace(/\/$/, '') || '/')
    if (!endpoint || !page || navigator.doNotTrack === '1' ||
        ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl)) return
    if (location.origin !== 'https://lizhang-aiandlaw.github.io' && !import.meta.env.DEV) return

    function record() {
      if (document.visibilityState !== 'visible') return
      document.removeEventListener('visibilitychange', record)
      // Read at send time so changes in /visits.html also apply to open tabs.
      try {
        if (localStorage.getItem('exclude-page-views') === '1') return
      } catch {
        // Storage can be unavailable. Keep the default behavior in that case.
      }
      const mode = navigator.webdriver ? 'automated' : 'browser'
      void fetch(`${endpoint}/view/${page}/${mode}`, {
        method: 'POST', mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer',
        keepalive: true, redirect: 'error',
      }).catch(() => { /* The site works even when the collector is blocked. */ })
    }

    // Cancel the first Strict Mode mount and ignore background preloads.
    const timer = window.setTimeout(() => {
      document.addEventListener('visibilitychange', record)
      record()
    }, 0)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', record)
    }
  }, [pathname])
}
