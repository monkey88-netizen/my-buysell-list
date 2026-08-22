'use client'

import { useEffect, useState } from 'react'

interface LivePriceProps {
  ticker: string
  entryPrice: number
  quantity: number | null
}

export default function LivePrice({ ticker, entryPrice, quantity }: LivePriceProps) {
  const [price, setPrice] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/prices?symbols=${encodeURIComponent(ticker)}`)
      .then((r) => r.json())
      .then((data) => {
        setPrice(data[ticker] ?? null)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [ticker])

  if (loading) {
    return (
      <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400 animate-pulse">
        현재가 불러오는 중...
      </div>
    )
  }

  if (!price) return null

  const pct = ((price - entryPrice) / entryPrice) * 100
  const amount = quantity ? (price - entryPrice) * quantity : null
  const isProfit = pct >= 0

  return (
    <div className={`mt-3 pt-3 border-t border-gray-100 ${isProfit ? 'text-green-600' : 'text-red-500'}`}>
      <div className="flex items-center justify-between text-sm font-semibold">
        <span>현재가 {price.toLocaleString('ko-KR')}원</span>
        <span>
          {isProfit ? '+' : ''}{pct.toFixed(2)}%
        </span>
      </div>
      {amount !== null && (
        <div className="text-xs mt-0.5 text-right font-medium">
          {isProfit ? '+' : ''}{amount.toLocaleString('ko-KR')}원
        </div>
      )}
    </div>
  )
}
