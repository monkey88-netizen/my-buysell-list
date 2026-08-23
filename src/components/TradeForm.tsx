'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Trade, TradeFormData, TradeStatus } from '@/types/trade'
import ImageUpload from './ImageUpload'

interface TradeFormProps {
  initialData?: Trade
  mode: 'create' | 'edit'
}

const defaultForm: TradeFormData = {
  stock_name: '',
  ticker: '',
  trade_date: new Date().toISOString().split('T')[0],
  entry_price: '',
  quantity: '',
  target_price: '',
  stop_loss: '',
  exit_price: '',
  exit_date: '',
  status: 'holding',
  buy_reason: '',
  exit_reason: '',
  memo: '',
}

export default function TradeForm({ initialData, mode }: TradeFormProps) {
  const router = useRouter()
  const [form, setForm] = useState<TradeFormData>(
    initialData
      ? {
          stock_name: initialData.stock_name,
          ticker: initialData.ticker ?? '',
          trade_date: initialData.trade_date,
          entry_price: String(initialData.entry_price),
          quantity: String(initialData.quantity ?? ''),
          target_price: String(initialData.target_price ?? ''),
          stop_loss: String(initialData.stop_loss ?? ''),
          exit_price: String(initialData.exit_price ?? ''),
          exit_date: initialData.exit_date ?? '',
          status: initialData.status,
          buy_reason: initialData.buy_reason,
          exit_reason: initialData.exit_reason ?? '',
          memo: initialData.memo ?? '',
        }
      : defaultForm
  )
  const [chartImages, setChartImages] = useState<string[]>(
    initialData?.chart_images ?? []
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set(field: keyof TradeFormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.stock_name || !form.trade_date || !form.entry_price) {
      setError('종목명, 매수일, 진입가격은 필수 입력입니다.')
      return
    }
    setLoading(true)
    setError('')

    const payload = {
      stock_name: form.stock_name.trim(),
      ticker: form.ticker.trim().toUpperCase() || null,
      trade_date: form.trade_date,
      entry_price: Number(form.entry_price),
      quantity: form.quantity ? Number(form.quantity) : null,
      target_price: form.target_price ? Number(form.target_price) : null,
      stop_loss: form.stop_loss ? Number(form.stop_loss) : null,
      exit_price: form.exit_price ? Number(form.exit_price) : null,
      exit_date: form.exit_date || null,
      status: form.status as TradeStatus,
      buy_reason: form.buy_reason.trim(),
      exit_reason: form.exit_reason.trim() || null,
      memo: form.memo.trim() || null,
      chart_images: chartImages,
    }

    let err
    if (mode === 'create') {
      const res = await supabase.from('trades').insert([payload])
      err = res.error
    } else {
      const res = await supabase.from('trades').update(payload).eq('id', initialData!.id)
      err = res.error
    }

    if (err) {
      setError('저장 중 오류가 발생했습니다: ' + err.message)
      setLoading(false)
      return
    }
    router.push('/')
    router.refresh()
  }

  const showExitFields = form.status === 'sold' || form.status === 'stopped'

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">
          {error}
        </div>
      )}

      {/* 기본 정보 */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-4">
        <h2 className="font-semibold text-gray-700 text-sm">기본 정보</h2>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">종목명 *</label>
            <input
              className="input"
              placeholder="예: 삼성전자"
              value={form.stock_name}
              onChange={(e) => set('stock_name', e.target.value)}
            />
          </div>
          <div>
            <label className="label">티커 (현재가 조회용)</label>
            <input
              className="input"
              placeholder="예: 005930.KS"
              value={form.ticker}
              onChange={(e) => set('ticker', e.target.value)}
            />
          </div>
        </div>
        <p className="text-xs text-gray-400 -mt-2">
          국내: 종목코드.KS (코스피) / 종목코드.KQ (코스닥) · 해외: AAPL, TSLA 등
        </p>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">매수일 *</label>
            <input
              type="date"
              className="input"
              value={form.trade_date}
              onChange={(e) => set('trade_date', e.target.value)}
            />
          </div>
          <div>
            <label className="label">수량</label>
            <input
              type="number"
              className="input"
              placeholder="주"
              value={form.quantity}
              onChange={(e) => set('quantity', e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">진입가격 *</label>
            <input
              type="number"
              className="input"
              placeholder="원"
              value={form.entry_price}
              onChange={(e) => set('entry_price', e.target.value)}
            />
          </div>
          <div>
            <label className="label">손절가</label>
            <input
              type="number"
              className="input"
              placeholder="원"
              value={form.stop_loss}
              onChange={(e) => set('stop_loss', e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="label">목표가</label>
          <input
            type="number"
            className="input"
            placeholder="원"
            value={form.target_price}
            onChange={(e) => set('target_price', e.target.value)}
          />
        </div>
      </section>

      {/* 차트 이미지 */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-3">
        <h2 className="font-semibold text-gray-700 text-sm">차트 이미지</h2>
        <ImageUpload images={chartImages} onChange={setChartImages} />
      </section>

      {/* 매수 이유 */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-4">
        <h2 className="font-semibold text-gray-700 text-sm">매수 이유</h2>
        <textarea
          className="input min-h-[100px] resize-none"
          placeholder="왜 이 종목을 매수했나요? (패턴, 뉴스, 기술적 분석 등)"
          value={form.buy_reason}
          onChange={(e) => set('buy_reason', e.target.value)}
        />
      </section>

      {/* 현재 상태 */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-4">
        <h2 className="font-semibold text-gray-700 text-sm">현재 상태</h2>

        <div className="grid grid-cols-3 gap-2">
          {(['holding', 'sold', 'stopped'] as TradeStatus[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => set('status', s)}
              className={`py-2 rounded-xl text-sm font-medium border transition-all ${
                form.status === s
                  ? s === 'holding'
                    ? 'bg-blue-500 text-white border-blue-500'
                    : s === 'sold'
                    ? 'bg-green-500 text-white border-green-500'
                    : 'bg-red-500 text-white border-red-500'
                  : 'bg-gray-50 text-gray-600 border-gray-200'
              }`}
            >
              {s === 'holding' ? '보유중' : s === 'sold' ? '매도완료' : '손절'}
            </button>
          ))}
        </div>

        {showExitFields && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">
                  {form.status === 'sold' ? '매도가격' : '손절가격'}
                </label>
                <input
                  type="number"
                  className="input"
                  placeholder="원"
                  value={form.exit_price}
                  onChange={(e) => set('exit_price', e.target.value)}
                />
              </div>
              <div>
                <label className="label">
                  {form.status === 'sold' ? '매도일' : '손절일'}
                </label>
                <input
                  type="date"
                  className="input"
                  value={form.exit_date}
                  onChange={(e) => set('exit_date', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="label">
                {form.status === 'sold' ? '매도 이유' : '손절 이유'}
              </label>
              <textarea
                className="input min-h-[80px] resize-none"
                placeholder="왜 매도/손절했나요?"
                value={form.exit_reason}
                onChange={(e) => set('exit_reason', e.target.value)}
              />
            </div>
          </div>
        )}
      </section>

      {/* 메모 */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-4">
        <h2 className="font-semibold text-gray-700 text-sm">메모 (선택)</h2>
        <textarea
          className="input min-h-[80px] resize-none"
          placeholder="추가 메모..."
          value={form.memo}
          onChange={(e) => set('memo', e.target.value)}
        />
      </section>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-semibold text-base shadow-sm active:bg-indigo-700 disabled:opacity-50 transition-colors"
      >
        {loading ? '저장 중...' : mode === 'create' ? '매매일지 저장' : '수정 저장'}
      </button>
    </form>
  )
}
