import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Trade } from '@/types/trade'
import { formatPrice, formatDate, calcProfitLoss, statusLabel, statusColor } from '@/lib/utils'
import DeleteButton from './DeleteButton'

export const revalidate = 0

export default async function TradeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data } = await supabase.from('trades').select('*').eq('id', id).single()

  if (!data) notFound()
  const trade = data as Trade
  const pl = calcProfitLoss(trade.entry_price, trade.exit_price, trade.quantity)
  const isProfit = pl ? pl.amount >= 0 : null

  return (
    <div className="max-w-lg mx-auto px-4 pb-10">
      <div className="pt-12 pb-4 flex items-center justify-between">
        <Link href="/" className="text-indigo-600 font-medium text-sm">
          ← 목록
        </Link>
        <Link href={`/trade/${trade.id}/edit`} className="text-sm text-gray-500 font-medium">
          수정
        </Link>
      </div>

      {/* 종목 헤더 */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-2xl font-bold text-gray-900">{trade.stock_name}</h1>
          <span className={`text-sm font-semibold px-3 py-1 rounded-full ${statusColor(trade.status)}`}>
            {statusLabel(trade.status)}
          </span>
        </div>
        <p className="text-sm text-gray-400">매수일: {formatDate(trade.trade_date)}</p>
        {trade.exit_date && (
          <p className="text-sm text-gray-400">
            {trade.status === 'sold' ? '매도일' : '손절일'}: {formatDate(trade.exit_date)}
          </p>
        )}
      </div>

      {/* 가격 정보 */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
        <h2 className="font-semibold text-gray-700 text-sm mb-3">가격 정보</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">진입가격</p>
            <p className="font-semibold text-gray-900">{formatPrice(trade.entry_price)}</p>
          </div>
          {trade.quantity && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">수량</p>
              <p className="font-semibold text-gray-900">{trade.quantity.toLocaleString()}주</p>
            </div>
          )}
          {trade.stop_loss && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">손절가</p>
              <p className="font-semibold text-red-500">{formatPrice(trade.stop_loss)}</p>
            </div>
          )}
          {trade.target_price && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">목표가</p>
              <p className="font-semibold text-green-600">{formatPrice(trade.target_price)}</p>
            </div>
          )}
          {trade.exit_price && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">
                {trade.status === 'sold' ? '매도가격' : '손절가격'}
              </p>
              <p className="font-semibold text-gray-900">{formatPrice(trade.exit_price)}</p>
            </div>
          )}
        </div>

        {pl !== null && (
          <div
            className={`mt-4 pt-4 border-t border-gray-100 ${isProfit ? 'text-green-600' : 'text-red-500'}`}
          >
            <p className="text-xs text-gray-400 mb-1">손익</p>
            <p className="text-xl font-bold">
              {isProfit ? '+' : ''}
              {pl.amount.toLocaleString('ko-KR')}원
            </p>
            <p className="text-sm font-medium">
              {isProfit ? '+' : ''}
              {pl.pct.toFixed(2)}%
            </p>
          </div>
        )}
      </div>

      {/* 차트 이미지 */}
      {trade.chart_images && trade.chart_images.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <h2 className="font-semibold text-gray-700 text-sm mb-3">차트 이미지</h2>
          <div className="space-y-2">
            {trade.chart_images.map((url, i) => (
              <div key={i} className="relative w-full aspect-video rounded-xl overflow-hidden border border-gray-100">
                <Image src={url} alt={`차트 ${i + 1}`} fill className="object-contain" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 매수 이유 */}
      {trade.buy_reason && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <h2 className="font-semibold text-gray-700 text-sm mb-2">매수 이유</h2>
          <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{trade.buy_reason}</p>
        </div>
      )}

      {/* 매도/손절 이유 */}
      {trade.exit_reason && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <h2 className="font-semibold text-gray-700 text-sm mb-2">
            {trade.status === 'sold' ? '매도 이유' : '손절 이유'}
          </h2>
          <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{trade.exit_reason}</p>
        </div>
      )}

      {/* 메모 */}
      {trade.memo && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <h2 className="font-semibold text-gray-700 text-sm mb-2">메모</h2>
          <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{trade.memo}</p>
        </div>
      )}

      <DeleteButton id={trade.id} />
    </div>
  )
}
