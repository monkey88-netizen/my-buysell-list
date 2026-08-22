'use client'

import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function DeleteButton({ id }: { id: string }) {
  const router = useRouter()

  async function handleDelete() {
    if (!confirm('이 매매 기록을 삭제하시겠습니까?')) return
    await supabase.from('trades').delete().eq('id', id)
    router.push('/')
    router.refresh()
  }

  return (
    <button
      onClick={handleDelete}
      className="w-full py-3 mt-2 bg-red-50 text-red-500 rounded-2xl font-medium text-sm border border-red-100 active:bg-red-100 transition-colors"
    >
      삭제
    </button>
  )
}
