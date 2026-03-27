"use client"

import { useEffect, useRef, useState } from "react"
import type { AvatarState } from "@/lib/visual-types"
import type { Teacher, TeachingStyle } from "@/lib/teachers"
import { Volume2, VolumeX } from "lucide-react"

interface TeacherAvatarProps {
  teacher: Teacher | null
  teachingStyle: TeachingStyle | null
  avatarState: AvatarState
  narrationText?: string
  language?: string
  videoUrl?: string | null
}

const STATE_CONFIG: Record<AvatarState, { label: string; color: string; dotClass: string }> = {
  idle: { label: "Ready", color: "bg-emerald-500", dotClass: "" },
  talking: { label: "Explaining", color: "bg-blue-500", dotClass: "animate-pulse" },
  thinking: { label: "Thinking", color: "bg-amber-500", dotClass: "animate-pulse" },
  pointing: { label: "Look here!", color: "bg-purple-500", dotClass: "animate-pulse" },
  celebrating: { label: "Great job!", color: "bg-pink-500", dotClass: "animate-bounce" },
}

export function TeacherAvatar({ teacher, teachingStyle, avatarState, videoUrl }: TeacherAvatarProps) {
  const [isMuted, setIsMuted] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const [videoEnded, setVideoEnded] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const showVideo = videoUrl && videoReady && !videoEnded

  // Reset when new video URL arrives
  useEffect(() => {
    if (!videoUrl) {
      setVideoReady(false)
      setVideoEnded(false)
      return
    }
    setVideoEnded(false)
    setVideoReady(false)
  }, [videoUrl])

  // Auto-play video when ready
  useEffect(() => {
    if (videoReady && videoRef.current) {
      videoRef.current.muted = isMuted
      videoRef.current.play().catch(() => {})
    }
  }, [videoReady, isMuted])

  const handleMuteToggle = () => {
    setIsMuted((prev) => {
      const next = !prev
      if (videoRef.current) {
        videoRef.current.muted = next
      }
      return next
    })
  }

  const effectiveState: AvatarState = showVideo ? "talking" : avatarState
  const stateInfo = STATE_CONFIG[effectiveState]

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden bg-gradient-to-b from-gray-900/90 to-gray-950/95 border border-white/10 shadow-xl shadow-black/20">
      {/* AvatarTalk Video */}
      {videoUrl && (
        <video
          ref={videoRef}
          src={videoUrl}
          className={`absolute inset-0 w-full h-full object-cover rounded-xl transition-opacity duration-500 ${
            showVideo ? "opacity-100 z-[2]" : "opacity-0 z-0"
          }`}
          playsInline
          onCanPlay={() => setVideoReady(true)}
          onEnded={() => setVideoEnded(true)}
          onError={() => {
            setVideoReady(false)
            setVideoEnded(true)
          }}
        />
      )}

      {/* Waiting state (no video yet or video ended) */}
      {!showVideo && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          {/* Teacher initials circle */}
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">
            {teacher?.name
              ? teacher.name
                  .split(" ")
                  .filter((w) => w[0] && w[0] === w[0].toUpperCase())
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")
              : "AI"}
          </div>

          {/* Thinking animation */}
          {avatarState === "thinking" && (
            <div className="flex gap-1.5">
              <span className="w-2 h-2 bg-amber-400 rounded-full teacher-think-dot" style={{ animationDelay: "0s" }} />
              <span className="w-2 h-2 bg-amber-400 rounded-full teacher-think-dot" style={{ animationDelay: "0.2s" }} />
              <span className="w-2 h-2 bg-amber-400 rounded-full teacher-think-dot" style={{ animationDelay: "0.4s" }} />
            </div>
          )}
        </div>
      )}

      {/* Top: name + mute */}
      <div className="absolute top-1.5 left-2 right-2 flex items-center justify-between z-10">
        <span className="text-[9px] font-semibold text-white/80 truncate max-w-[90px] drop-shadow-md">
          {teacher?.name || "AI Tutor"}
        </span>
        <button
          onClick={handleMuteToggle}
          className="w-5 h-5 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center transition-colors"
          title={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
            <VolumeX className="w-2.5 h-2.5 text-white/70" />
          ) : (
            <Volume2 className="w-2.5 h-2.5 text-white/70" />
          )}
        </button>
      </div>

      {/* Bottom: status */}
      <div className="absolute bottom-1.5 left-0 right-0 flex items-center justify-center gap-1 z-10">
        <div className={`w-1.5 h-1.5 rounded-full ${stateInfo.color} ${stateInfo.dotClass}`} />
        <span className="text-[8px] text-white/70 font-medium drop-shadow-md">{stateInfo.label}</span>
      </div>
    </div>
  )
}
