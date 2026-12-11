'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { getClientSideURL } from '@/utilities/getURL'

type Video = {
  id: string
  youtubeURL: string
  title: string
  tags: { id: string; name: string }[]
}

// Explicit text colours so the buttons stay readable in both light and dark mode
const tagButtonClass = (selected: boolean) =>
  selected
    ? 'bg-asukamethod-hover text-white'
    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'

export default function VideoGalleryPage() {
  const params = useParams()
  const lang = (params?.lang as string) || 'en'
  const [videos, setVideos] = useState<Video[]>([])
  const [selectedTag, setSelectedTag] = useState<string | null>(null)

  useEffect(() => {
    const fetchVideos = async () => {
      const res = await fetch(`${getClientSideURL()}/api/videos?depth=1&locale=${lang}`)
      const json = await res.json()
      setVideos(json.docs)
    }
    fetchVideos()
  }, [lang])

  const filteredVideos = selectedTag
    ? videos.filter((video) => video.tags?.some((tag) => tag.id === selectedTag))
    : videos

  const allTags = Array.from(
    new Map(
      videos
        .flatMap((video) => video.tags || [])
        .map((tag) => [tag.id, tag])
    ).values()
  )

  return (
    <div className="p-6">
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedTag(null)}
          aria-pressed={selectedTag === null}
          className={`px-4 py-1 rounded ${tagButtonClass(selectedTag === null)}`}
        >
          All
        </button>
        {allTags.map((tag) => (
          <button
            key={tag.id}
            onClick={() => setSelectedTag(tag.id)}
            aria-pressed={selectedTag === tag.id}
            className={`px-4 py-1 rounded ${tagButtonClass(selectedTag === tag.id)}`}
          >
            {tag.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVideos.map((video) => (
          <div key={video.id} className="aspect-video">
            <iframe
              className="w-full h-full rounded shadow"
              src={`https://www.youtube.com/embed/${video.youtubeURL}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={video.title}
            />
            <p className="mt-2 text-sm">{video.title}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
