import Link from 'next/link'
import { Trade } from '@/types/trade'
import { formatPrice, formatDate, calcProfitLoss, statusLabel, statusColor } from '@/lib/utils'

interface TradeCardProps {
  trade: Trade
  currentPrice?: number | null
}

export default function TradeCard({ trade, currentPrice }: TradeCardProps) {
  const pl = calcProfitLoss(trade.entry_price, trade.exit_price, trade.quantity)
  const isProfit = pl ? pl.amount >= 0 : null

  const currentPl =
    trade.status === 'holding' && currentPrice && trade.quantity
      ? calcProfitLoss(trade.entry_price, currentPrice, trade.quantity)
      : null
  const isCurrentProfit = currentPl ? currentPl.amount >= 0 : null

  return (
    <Link href={`/trade/${trade.id}`}>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 active:bg-gray-50 transition-colors">
        <div className="flex items-start justify-between mb-2">
          <div>
            <span className="font-bold text-lg text-gray-900">{trade.stock_name}</span>
            <span className="ml-2 text-sm text-gray-400">{formatDate(trade.trade_date)}</span>
          </div>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor(trade.status)}`}>
            {statusLabel(trade.status)}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-sm mt-3">
          <div>
            <p className="text-gray-400 text-xs mb-0.5">진입가</p>
            <p className="font-medium text-gray-800">{formatPrice(trade.entry_price)}</p>
          </div>
          {trade.stop_loss && (
            <div>
              <p className="text-gray-400 text-xs mb-0.5">손절가</p>
              <p className="font-medium text-red-500">{formatPrice(trade.stop_loss)}</p>
            </div>
          )}
          {trade.target_price && (
            <div>
              <p className="text-gray-400 text-xs mb-0.5">목표가</p>
              <p className="font-medium text-green-600">{formatPrice(trade.target_price)}</p>
            </div>
          )}
          {trade.exit_price && (
            <div>
              <p className="text-gray-400 text-xs mb-0.5">
                {trade.status === 'sold' ? '매도가' : '손절가'}
              </p>
              <p className="font-medium text-gray-800">{formatPrice(trade.exit_price)}</p>
            </div>
          )}
          {currentPrice && trade.status === 'holding' && (
            <div>
              <p className="text-gray-400 text-xs mb-0.5">현재가</p>
              <p className="font-medium text-indigo-600">{formatPrice(currentPrice)}</p>
            </div>
          )}
        </div>

        {/* 보유중 실시간 수익률 */}
        {currentPl !== null && (
          <div
            className={`mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-sm font-semibold ${
              isCurrentProfit ? 'text-green-600' : 'text-red-500'
            }`}
          >
            <span>현재 손익</span>
            <span>
              {isCurrentProfit ? '+' : ''}
              {currentPl.amount.toLocaleString('ko-KR')}원 ({isCurrentProfit ? '+' : ''}
              {currentPl.pct.toFixed(2)}%)
            </span>
          </div>
        )}

        {/* 확정 손익 (매도/손절 완료) */}
        {pl !== null && (
          <div
            className={`mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-sm font-semibold ${
              isProfit ? 'text-green-600' : 'text-red-500'
            }`}
          >
            <span>{isProfit ? '수익' : '손실'}</span>
            <span>
              {isProfit ? '+' : ''}
              {pl.amount.toLocaleString('ko-KR')}원 ({isProfit ? '+' : ''}
              {pl.pct.toFixed(2)}%)
            </span>
          </div>
        )}

        {trade.buy_reason && (
          <p className="mt-2 text-xs text-gray-400 line-clamp-1">{trade.buy_reason}</p>
        )}
      </div>
    </Link>
  )
}
