import { Trade } from '@/types/trade'
import { calcProfitLoss } from '@/lib/utils'

export default function StatsBar({ trades }: { trades: Trade[] }) {
  const closed = trades.filter((t) => t.status !== 'holding')
  const wins = closed.filter((t) => {
    const pl = calcProfitLoss(t.entry_price, t.exit_price, t.quantity)
    return pl && pl.amount > 0
  })
  const totalPL = closed.reduce((sum, t) => {
    const pl = calcProfitLoss(t.entry_price, t.exit_price, t.quantity)
    return sum + (pl ? pl.amount : 0)
  }, 0)
  const winRate = closed.length > 0 ? Math.round((wins.length / closed.length) * 100) : 0

  return (
    <div className="grid grid-cols-3 gap-2 mb-4">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 text-center">
        <p className="text-xs text-gray-400 mb-1">전체 매매</p>
        <p className="text-xl font-bold text-gray-800">{trades.length}</p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 text-center">
        <p className="text-xs text-gray-400 mb-1">승률</p>
        <p className="text-xl font-bold text-indigo-600">{winRate}%</p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 text-center">
        <p className="text-xs text-gray-400 mb-1">총 손익</p>
        <p
          className={`text-base font-bold ${
            totalPL >= 0 ? 'text-green-600' : 'text-red-500'
          }`}
        >
          {totalPL >= 0 ? '+' : ''}
          {totalPL.toLocaleString('ko-KR')}
        </p>
      </div>
    </div>
  )
}
