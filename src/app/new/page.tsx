import Link from 'next/link'
import TradeForm from '@/components/TradeForm'

export default function NewTradePage() {
  return (
    <div className="max-w-lg mx-auto px-4 pb-10">
      <div className="pt-12 pb-4 flex items-center gap-3">
        <Link href="/" className="text-indigo-600 font-medium text-sm">
          ← 목록
        </Link>
        <h1 className="text-xl font-bold text-gray-900">새 매매 기록</h1>
      </div>
      <TradeForm mode="create" />
    </div>
  )
}
