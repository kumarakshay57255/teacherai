"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import { GraduationCap } from "lucide-react"
import { Teacher, TeachingStyle } from "@/lib/teachers"

interface WhiteboardPanelProps {
  latestMessage: string | null
  isThinking: boolean
  teacher: Teacher | null
  teachingStyle: TeachingStyle | null
  subject: string
  topic: string
}

const styleColors: Record<string, string> = {
  "Strict & Serious": "#3b82f6",
  "Chill & Funny": "#f97316",
  "Story-based": "#10b981",
}

function preprocessForBoard(raw: string): string {
  return raw
    .split("\n")
    .map((line) =>
      line
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/`(.+?)`/g, "$1")
        .replace(/^- /, "• ")
        .trimEnd()
    )
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
}

export function WhiteboardPanel({
  latestMessage,
  isThinking,
  teacher,
  teachingStyle,
  subject,
  topic,
}: WhiteboardPanelProps) {
  const [displayedText, setDisplayedText] = useState("")
  const [isWriting, setIsWriting] = useState(false)
  const [isExiting, setIsExiting] = useState(false)
  const [boardKey, setBoardKey] = useState(0)

  const typewriterRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const charIndexRef = useRef(0)

  const styleColor = teachingStyle ? styleColors[teachingStyle] : "#7c3aed"

  useEffect(() => {
    // Cancel any running typewriter
    if (typewriterRef.current) {
      clearInterval(typewriterRef.current)
      typewriterRef.current = null
    }

    if (!latestMessage) {
      setDisplayedText("")
      setIsWriting(false)
      setIsExiting(false)
      return
    }

    const cleaned = preprocessForBoard(latestMessage)

    const startTypewriter = () => {
      setBoardKey((k) => k + 1)
      setDisplayedText("")
      charIndexRef.current = 0
      setIsWriting(true)
      setIsExiting(false)

      typewriterRef.current = setInterval(() => {
        const idx = charIndexRef.current
        if (idx >= cleaned.length) {
          if (typewriterRef.current) clearInterval(typewriterRef.current)
          typewriterRef.current = null
          setIsWriting(false)
          return
        }
        setDisplayedText(cleaned.slice(0, idx + 1))
        charIndexRef.current = idx + 1
      }, 15)
    }

    // If there's content on the board, wipe it first
    if (displayedText) {
      setIsExiting(true)
      const wipeTimer = setTimeout(() => {
        startTypewriter()
      }, 300)
      return () => clearTimeout(wipeTimer)
    } else {
      startTypewriter()
    }

    return () => {
      if (typewriterRef.current) clearInterval(typewriterRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latestMessage])

  const showThinking = isThinking && !isWriting && !displayedText
  const showEmpty = !isThinking && !displayedText && !isWriting

  return (
    <div className="relative h-full flex flex-col bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-3 shrink-0">
        <div className="glass-card px-3 py-1.5 rounded-full flex items-center gap-2">
          <GraduationCap className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-medium text-foreground/80">{subject}</span>
        </div>
        <div
          className="px-3 py-1.5 rounded-full text-xs font-medium"
          style={{ backgroundColor: styleColor + "25", color: styleColor }}
        >
          {topic}
        </div>
      </div>

      {/* Board frame + surface */}
      <div className="flex-1 flex flex-col px-5 pb-2 min-h-0">
        {/* Wooden frame */}
        <div
          className="flex-1 flex flex-col min-h-0 rounded-sm"
          style={{
            border: "12px solid #6b3e11",
            boxShadow:
              "inset 0 0 0 3px #8b5523, inset 0 0 0 5px #5a3208, 4px 8px 24px rgba(0,0,0,0.6), 0 2px 4px rgba(0,0,0,0.4)",
          }}
        >
          {/* Board surface */}
          <div
            key={boardKey}
            className={`whiteboard-surface whiteboard-lines flex-1 flex flex-col min-h-0 relative ${
              isExiting ? "whiteboard-surface-exit" : ""
            }`}
          >
            {/* Content area */}
            <div className="flex-1 overflow-y-auto p-4 min-h-0" style={{ maxHeight: 340 }}>
              {showThinking && (
                <div className="flex items-center gap-2 mt-8 ml-2">
                  <span
                    className="board-thinking-dot w-3 h-3 rounded-full inline-block"
                    style={{ backgroundColor: "#1a3028" }}
                  />
                  <span
                    className="board-thinking-dot w-3 h-3 rounded-full inline-block"
                    style={{ backgroundColor: "#1a3028" }}
                  />
                  <span
                    className="board-thinking-dot w-3 h-3 rounded-full inline-block"
                    style={{ backgroundColor: "#1a3028" }}
                  />
                </div>
              )}

              {showEmpty && (
                <p
                  className="whiteboard-text italic mt-6 ml-2"
                  style={{ opacity: 0.35, fontSize: "0.95rem" }}
                >
                  Waiting for lesson to begin…
                </p>
              )}

              {(displayedText || isWriting) && (
                <div className="whiteboard-text text-sm leading-[30px] ml-1">
                  {displayedText}
                  {isWriting && <span className="cursor-blink" />}
                </div>
              )}
            </div>

            {/* Chalk tray */}
            <div className="chalk-tray h-5 shrink-0 flex items-center px-4 gap-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="rounded-sm"
                  style={{
                    width: 32 - i * 4,
                    height: 7,
                    background:
                      i === 0
                        ? "rgba(255,255,255,0.85)"
                        : i === 1
                        ? "rgba(255,220,150,0.7)"
                        : "rgba(180,220,255,0.6)",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.3)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Teacher row */}
      <div className="flex items-center gap-3 px-5 py-3 shrink-0">
        {/* Avatar */}
        <div
          className={`w-16 h-16 rounded-full overflow-hidden border-2 shrink-0 ${
            isWriting ? "teacher-writing" : "teacher-idle"
          }`}
          style={{ borderColor: styleColor }}
        >
          {teacher ? (
            <Image
              src={teacher.avatarUrl}
              alt={teacher.name}
              width={64}
              height={64}
              className="w-full h-full object-cover"
              unoptimized
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-2xl font-bold text-white"
              style={{ backgroundColor: styleColor }}
            >
              AI
            </div>
          )}
        </div>

        {/* Name + info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">
            {teacher ? teacher.name : "AI Tutor"}
          </p>
          <p className="text-xs text-foreground/50 truncate">
            {teacher ? teacher.catchphrase : "Your personal learning assistant"}
          </p>
          {teachingStyle && (
            <span
              className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-medium"
              style={{ backgroundColor: styleColor + "25", color: styleColor }}
            >
              {teachingStyle}
            </span>
          )}
        </div>

        {/* Status pill */}
        <div className="shrink-0">
          {isWriting && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Writing
            </span>
          )}
          {isThinking && !isWriting && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-500/15 text-yellow-400">
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
              Thinking
            </span>
          )}
          {!isThinking && !isWriting && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/15 text-primary">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              Ready
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
