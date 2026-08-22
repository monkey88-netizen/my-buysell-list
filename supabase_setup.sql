-- Supabase에서 실행할 SQL
-- Table Editor > New table 대신, SQL Editor에 붙여넣고 Run 하세요

CREATE TABLE trades (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  stock_name TEXT NOT NULL,
  trade_date DATE NOT NULL,
  entry_price DECIMAL(12,2) NOT NULL,
  quantity INTEGER,
  target_price DECIMAL(12,2),
  stop_loss DECIMAL(12,2),
  exit_price DECIMAL(12,2),
  exit_date DATE,
  status TEXT DEFAULT 'holding' CHECK (status IN ('holding', 'sold', 'stopped')),
  buy_reason TEXT,
  exit_reason TEXT,
  memo TEXT
);

-- 외부에서 읽기/쓰기 가능하도록 RLS 비활성화 (개인용)
ALTER TABLE trades DISABLE ROW LEVEL SECURITY;
