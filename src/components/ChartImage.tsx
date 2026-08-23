'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function ChartImage({ url, className }: { url: string; className?: string }) {
  const [src, setSrc] = useState<string | null>(null)

  useEffect(() => {
    const path = url.split('/charts/')[1]
    if (!path) return
    supabase.storage
      .from('charts')
      .download(path)
      .then(({ data, error }) => {
        if (data && !error) setSrc(URL.createObjectURL(data))
      })
  }, [url])

  if (!src) {
    return (
      <div className={`bg-gray-100 rounded-xl animate-pulse ${className ?? 'w-full aspect-video'}`} />
    )
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="차트" className={`w-full rounded-xl ${className ?? ''}`} />
}
