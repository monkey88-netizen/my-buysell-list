import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Trade } from '@/types/trade'
import TradeForm from '@/components/TradeForm'

export default async function EditTradePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data } = await supabase.from('trades').select('*').eq('id', id).single()

  if (!data) notFound()
  const trade = data as Trade

  return (
    <div className="max-w-lg mx-auto px-4 pb-10">
      <div className="pt-12 pb-4 flex items-center gap-3">
        <Link href={`/trade/${trade.id}`} className="text-indigo-600 font-medium text-sm">
          ← 뒤로
        </Link>
        <h1 className="text-xl font-bold text-gray-900">매매 수정</h1>
      </div>
      <TradeForm mode="edit" initialData={trade} />
    </div>
  )
}
