import { useEffect } from 'react'

import { useLocation, useNavigationType } from 'react-router-dom'

export default function ScrollRestoration() {
  const { pathname, hash, key } = useLocation()

  const navigationType = useNavigationType()

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration

    window.history.scrollRestoration = 'auto'

    return () => {
      window.history.scrollRestoration = previousRestoration
    }
  }, [])

  useEffect(() => {
    if (hash) {
      const frame = window.requestAnimationFrame(() => {
        let elementId = hash.slice(1)

        try {
          elementId = decodeURIComponent(elementId)
        } catch {
          // Keep the original fragment.
        }

        const target = document.getElementById(elementId)

        target?.scrollIntoView({
          behavior: 'instant',
          block: 'start',
        })
      })

      return () => {
        window.cancelAnimationFrame(frame)
      }
    }

    if (navigationType === 'POP') {
      return
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  }, [pathname, hash, key, navigationType])

  return null
}
