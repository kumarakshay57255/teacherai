"use client"

import { OverallProgress as OverallProgressType } from "@/lib/api"
import { ProgressRing } from "./ProgressRing"
import { BookOpen, HelpCircle, FileText, Video } from "lucide-react"

interface OverallProgressProps {
  progress: OverallProgressType
}

export function OverallProgressWidget({ progress }: OverallProgressProps) {
  const total = progress.totalTopics * 4 // 4 activities per topic
  const completed = progress.learnCompleted + progress.quizCompleted + progress.notesCompleted + progress.videoCompleted
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  const activities = [
    { name: "Learn", done: progress.learnCompleted, total: progress.totalTopics, icon: BookOpen, color: "#7c3aed" },
    { name: "Quiz", done: progress.quizCompleted, total: progress.totalTopics, icon: HelpCircle, color: "#ec4899" },
    { name: "Notes", done: progress.notesCompleted, total: progress.totalTopics, icon: FileText, color: "#f59e0b" },
    { name: "Video", done: progress.videoCompleted, total: progress.totalTopics, icon: Video, color: "#22c55e" },
  ]

  return (
    <div className="glass-card rounded-2xl p-5">
      <h3 className="text-xs font-bold text-foreground/50 uppercase tracking-wider mb-4">Your Progress</h3>

      <div className="flex justify-center mb-4">
        <ProgressRing percentage={pct} size={100} strokeWidth={7} />
      </div>

      <div className="space-y-2.5">
        {activities.map((act) => {
          const Icon = act.icon
          const actPct = act.total > 0 ? (act.done / act.total) * 100 : 0
          return (
            <div key={act.name} className="flex items-center gap-2.5">
              <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: act.color }} />
              <span className="text-xs text-foreground/60 w-12">{act.name}</span>
              <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${actPct}%`, backgroundColor: act.color }}
                />
              </div>
              <span className="text-[10px] text-foreground/40 w-10 text-right">
                {act.done}/{act.total}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
