import { TradeStatus } from '@/types/trade'

export function formatPrice(price: number | null): string {
  if (price === null) return '-'
  return price.toLocaleString('ko-KR') + '원'
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}

export function calcProfitLoss(entryPrice: number, exitPrice: number | null, quantity: number | null) {
  if (!exitPrice || !quantity) return null
  const amount = (exitPrice - entryPrice) * quantity
  const pct = ((exitPrice - entryPrice) / entryPrice) * 100
  return { amount, pct }
}

export function statusLabel(status: TradeStatus): string {
  if (status === 'holding') return '보유중'
  if (status === 'sold') return '매도완료'
  return '손절'
}

export function statusColor(status: TradeStatus): string {
  if (status === 'holding') return 'bg-blue-100 text-blue-700'
  if (status === 'sold') return 'bg-green-100 text-green-700'
  return 'bg-red-100 text-red-700'
}
