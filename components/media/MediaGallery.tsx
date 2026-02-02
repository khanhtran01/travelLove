
"use client"

import { useState } from "react"
import { Play } from "lucide-react"

interface Media {
  id: string
  url: string
  thumbnail_url: string | null
  type: 'image' | 'video'
  caption: string | null
}

export default function MediaGallery({ media }: { media: Media[] }) {
  const [selectedMedia, setSelectedMedia] = useState<Media | null>(null)

  if (media.length === 0) {
      return (
          <div className="text-center py-12 text-muted-foreground border rounded-lg bg-muted/20">
              Chưa có ảnh/video nào. Hãy chia sẻ những khoảnh khắc đáng nhớ của bạn.
          </div>
      )
  }

  return (
    <>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {media.map((item) => (
            <div 
                key={item.id} 
                className="aspect-square relative group overflow-hidden rounded-lg bg-muted cursor-pointer"
                onClick={() => setSelectedMedia(item)}
            >
                <img 
                    src={item.type === 'video' ? (item.thumbnail_url || item.url.replace(/\.[^/.]+$/, ".jpg")) : item.url} 
                    alt={item.caption || "Trip media"} 
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                {item.type === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-black/50 rounded-full p-2 text-white">
                            <Play className="h-6 w-6 fill-current" />
                        </div>
                    </div>
                )}
            </div>
        ))}
        </div>

        {/* Simple Lightbox */}
        {selectedMedia && (
             <div 
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 animate-in fade-in"
                onClick={() => setSelectedMedia(null)}
            >
                <div className="relative max-w-5xl max-h-full w-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
                    {selectedMedia.type === 'video' ? (
                        <video 
                            src={selectedMedia.url} 
                            controls 
                            autoPlay 
                            className="max-w-full max-h-[85vh] rounded-md" 
                        />
                    ) : (
                        <img 
                            src={selectedMedia.url} 
                            alt={selectedMedia.caption || ""} 
                            className="max-w-full max-h-[85vh] object-contain rounded-md" 
                        />
                    )}
                     <button 
                        className="absolute top-4 right-4 text-white hover:text-gray-300"
                        onClick={() => setSelectedMedia(null)}
                    >
                         ✕
                    </button>
                </div>
            </div>
        )}
    </>
  )
}
