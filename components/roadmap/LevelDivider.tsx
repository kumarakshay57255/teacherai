"use client"

import { BookOpen } from "lucide-react"

interface LevelDividerProps {
  level: number
  chapterName: string
  onJump: () => void
  showJump?: boolean
}

export function LevelDivider({ level, chapterName }: LevelDividerProps) {
  return (
    <div className="flex items-center gap-3 py-4 px-2">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent to-border" />
      <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-card border border-border">
        <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center">
          <BookOpen className="w-3.5 h-3.5 text-primary" />
        </div>
        <div>
          <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Chapter {level}</span>
          <p className="text-xs font-semibold text-foreground leading-tight">{chapterName}</p>
        </div>
      </div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent to-border" />
    </div>
  )
}
