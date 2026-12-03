type SnapEvent = 'success' | 'pending' | 'error' | 'close'
type Snap = {
  pay: (
    token: string,
    callbacks: Record<'onSuccess' | 'onPending' | 'onError' | 'onClose', () => void>,
  ) => void
  hide: () => void
}

declare global {
  interface Window {
    snap?: Snap
  }
}

let scriptLoad: Promise<Snap> | undefined
let loadedKey: string | undefined

function loadSnap(clientKey: string) {
  if (loadedKey && loadedKey !== clientKey)
    return Promise.reject(new Error('Konfigurasi Snap berubah. Muat ulang halaman.'))
  if (scriptLoad) return scriptLoad

  loadedKey = clientKey
  scriptLoad = new Promise<Snap>((resolve, reject) => {
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
    script.dataset.clientKey = clientKey
    script.referrerPolicy = 'no-referrer'
    function fail() {
      clearTimeout(timeout)
      script.remove()
      scriptLoad = undefined
      loadedKey = undefined
      reject(new Error('Snap Sandbox belum dapat dimuat. Coba kembali.'))
    }
    const timeout = window.setTimeout(fail, 8000)
    script.onload = () => {
      clearTimeout(timeout)
      if (window.snap) resolve(window.snap)
      else fail()
    }
    script.onerror = fail
    document.head.append(script)
  })
  return scriptLoad
}

export async function openSnap(
  token: string,
  clientKey: string,
  signal: AbortSignal,
  onEvent: (event: SnapEvent) => void,
) {
  const snap = await loadSnap(clientKey)
  signal.throwIfAborted()
  const close = () => snap.hide()
  let finished = false
  signal.addEventListener('abort', close, { once: true })
  const finish = (event: SnapEvent) => {
    if (finished) return
    finished = true
    signal.removeEventListener('abort', close)
    if (!signal.aborted) onEvent(event)
  }
  try {
    snap.pay(token, {
      onSuccess: () => finish('success'),
      onPending: () => finish('pending'),
      onError: () => finish('error'),
      onClose: () => finish('close'),
    })
  } catch (error) {
    signal.removeEventListener('abort', close)
    throw error
  }
}
