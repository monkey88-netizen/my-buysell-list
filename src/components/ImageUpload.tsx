'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'

interface ImageUploadProps {
  images: string[]
  onChange: (urls: string[]) => void
}

export default function ImageUpload({ images, onChange }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true)

    const newUrls: string[] = []
    for (const file of Array.from(files)) {
      const ext = file.name.split('.').pop()
      const path = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
      const { error } = await supabase.storage.from('charts').upload(path, file, {
        contentType: file.type,
      })
      if (!error) {
        const { data } = supabase.storage.from('charts').getPublicUrl(path)
        newUrls.push(data.publicUrl)
      }
    }

    onChange([...images, ...newUrls])
    setUploading(false)
  }

  async function handleRemove(url: string) {
    const path = url.split('/charts/')[1]
    await supabase.storage.from('charts').remove([path])
    onChange(images.filter((u) => u !== url))
  }

  return (
    <div className="space-y-3">
      {images.length > 0 && (
        <div className="space-y-2">
          {images.map((url) => (
            <div key={url} className="relative rounded-xl overflow-hidden bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt="차트"
                className="w-full rounded-xl"
                onError={(e) => console.error('Image load error:', url, e)}
              />
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs text-indigo-500 underline p-1 truncate"
              >
                이미지 직접 열기
              </a>
              <button
                type="button"
                onClick={() => handleRemove(url)}
                className="absolute top-2 right-2 bg-black/50 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 active:bg-gray-50 transition-colors disabled:opacity-50"
      >
        {uploading ? '업로드 중...' : '📷 차트 이미지 추가'}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  )
}
