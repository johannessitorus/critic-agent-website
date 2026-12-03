import { useEffect, useState } from 'react'
import { loadOrder, loadPayment } from '@/services/order-api'
import type { PrivateAccess } from '@/services/order-api'
import type { OrderOverview } from '../../../shared/orders.ts'

type StatusData = OrderOverview & { verification_available?: boolean }
type Snapshot = { data?: StatusData; error?: string }
const MAX_POLLS = 5
const POLL_INTERVAL = 5000

export function usePrivateStatus(access: PrivateAccess | undefined, payment: boolean) {
  const [snapshot, setSnapshot] = useState<Snapshot>({})
  const [version, setVersion] = useState(0)
  const [loading, setLoading] = useState(Boolean(access))
  const reference = access?.reference
  const token = access?.token

  useEffect(() => {
    if (!reference || !token) return
    const controller = new AbortController()
    let timer: number | undefined
    let count = 0

    async function load() {
      if (!reference || !token) return
      try {
        const data: StatusData = await (payment ? loadPayment : loadOrder)(
          { reference, token },
          controller.signal,
        )
        if (controller.signal.aborted) return
        setSnapshot({ data })
        if (
          payment &&
          data.verification_available !== false &&
          ['pending', 'unpaid'].includes(data.payment_status) &&
          ++count < MAX_POLLS
        ) {
          timer = window.setTimeout(() => void load(), POLL_INTERVAL)
        }
      } catch (error) {
        if (!controller.signal.aborted)
          setSnapshot((current) => ({
            ...current,
            error: error instanceof Error ? error.message : 'Status belum tersedia.',
          }))
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void load()
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [reference, token, payment, version])

  function refresh() {
    setLoading(true)
    setSnapshot((current) => ({ data: current.data }))
    setVersion((current) => current + 1)
  }

  return { ...snapshot, loading, refresh }
}
