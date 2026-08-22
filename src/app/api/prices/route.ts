import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const symbols = searchParams.get('symbols')?.split(',').filter(Boolean) ?? []

  if (symbols.length === 0) {
    return NextResponse.json({})
  }

  const prices: Record<string, number | null> = {}

  await Promise.all(
    symbols.map(async (symbol) => {
      try {
        const res = await fetch(
          `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`,
          { headers: { 'User-Agent': 'Mozilla/5.0' } }
        )
        const data = await res.json()
        prices[symbol] = data?.chart?.result?.[0]?.meta?.regularMarketPrice ?? null
      } catch {
        prices[symbol] = null
      }
    })
  )

  return NextResponse.json(prices, {
    headers: { 'Cache-Control': 's-maxage=300, stale-while-revalidate' },
  })
}
