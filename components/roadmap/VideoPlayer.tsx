"use client"

import { useState } from "react"
import { X, Video, ExternalLink } from "lucide-react"

interface VideoPlayerProps {
  topicName: string
  videoUrl?: string
  onClose: () => void
  onWatched: () => void
}

function getYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  )
  return match ? match[1] : null
}

export function VideoPlayer({ topicName, videoUrl, onClose, onWatched }: VideoPlayerProps) {
  const [loaded, setLoaded] = useState(false)
  const youtubeId = videoUrl ? getYouTubeId(videoUrl) : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="glass-card rounded-2xl w-full max-w-3xl overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-green-500/20 flex items-center justify-center">
              <Video className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground text-sm">Video Lesson</h2>
              <p className="text-xs text-foreground/40">{topicName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {videoUrl && (
              <a
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-accent transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-foreground/60" />
              </a>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-accent transition-colors"
            >
              <X className="w-4 h-4 text-foreground/60" />
            </button>
          </div>
        </div>

        {/* Video */}
        <div className="p-4">
          {youtubeId ? (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
              {!loaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-secondary">
                  <div className="text-center">
                    <Video className="w-10 h-10 text-foreground/20 mx-auto mb-2" />
                    <p className="text-sm text-foreground/40">Loading video...</p>
                  </div>
                </div>
              )}
              <iframe
                src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                title={topicName}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
                onLoad={() => {
                  setLoaded(true)
                  // Mark as watched after iframe loads (simplified — real tracking needs YouTube API)
                  setTimeout(onWatched, 5000)
                }}
              />
            </div>
          ) : (
            <div className="w-full aspect-video rounded-xl bg-secondary flex items-center justify-center">
              <div className="text-center">
                <Video className="w-12 h-12 text-foreground/15 mx-auto mb-3" />
                <p className="text-foreground/50 text-sm font-medium">Video coming soon</p>
                <p className="text-foreground/30 text-xs mt-1">
                  Admin will add a video lesson for this topic
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
