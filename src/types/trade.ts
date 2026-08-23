export type TradeStatus = 'holding' | 'sold' | 'stopped'

export interface Trade {
  id: string
  created_at: string
  stock_name: string
  ticker: string | null
  trade_date: string
  entry_price: number
  quantity: number | null
  target_price: number | null
  stop_loss: number | null
  exit_price: number | null
  exit_date: string | null
  status: TradeStatus
  buy_reason: string
  exit_reason: string | null
  memo: string | null
  chart_images: string[] | null
}

export interface TradeFormData {
  stock_name: string
  ticker: string
  trade_date: string
  entry_price: string
  quantity: string
  target_price: string
  stop_loss: string
  exit_price: string
  exit_date: string
  status: TradeStatus
  buy_reason: string
  exit_reason: string
  memo: string
}
