import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Trade } from '@/types/trade'
import TradeCard from '@/components/TradeCard'
import StatsBar from '@/components/StatsBar'

export const revalidate = 0

async function fetchCurrentPrices(tickers: string[]): Promise<Record<string, number | null>> {
  if (tickers.length === 0) return {}
  const prices: Record<string, number | null> = {}
  await Promise.all(
    tickers.map(async (symbol) => {
      try {
        const res = await fetch(
          `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`,
          { headers: { 'User-Agent': 'Mozilla/5.0' }, next: { revalidate: 300 } }
        )
        const data = await res.json()
        prices[symbol] = data?.chart?.result?.[0]?.meta?.regularMarketPrice ?? null
      } catch {
        prices[symbol] = null
      }
    })
  )
  return prices
}

export default async function HomePage() {
  const { data: trades, error } = await supabase
    .from('trades')
    .select('*')
    .order('trade_date', { ascending: false })

  const tradeList: Trade[] = trades ?? []

  const holdingTickers = tradeList
    .filter((t) => t.status === 'holding' && t.ticker)
    .map((t) => t.ticker!)

  const currentPrices = await fetchCurrentPrices([...new Set(holdingTickers)])

  return (
    <div className="max-w-lg mx-auto px-4 pb-24">
      <div className="pt-12 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">매매일지</h1>
          <p className="text-sm text-gray-400 mt-0.5">나의 주식 거래 기록</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm mb-4">
          데이터를 불러오지 못했습니다. Supabase 설정을 확인해주세요.
        </div>
      )}

      {tradeList.length > 0 && <StatsBar trades={tradeList} />}

      {tradeList.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-4xl mb-3">📋</p>
          <p className="font-medium">아직 매매 기록이 없습니다</p>
          <p className="text-sm mt-1">아래 버튼으로 첫 매매를 기록해보세요</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tradeList.map((trade) => (
            <TradeCard
              key={trade.id}
              trade={trade}
              currentPrice={trade.ticker ? (currentPrices[trade.ticker] ?? null) : null}
            />
          ))}
        </div>
      )}

      <div className="fixed bottom-6 left-0 right-0 px-4 max-w-lg mx-auto">
        <Link href="/new">
          <button className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-semibold text-base shadow-lg active:bg-indigo-700 transition-colors">
            + 새 매매 기록
          </button>
        </Link>
      </div>
    </div>
  )
}
