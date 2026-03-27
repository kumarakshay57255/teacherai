"use client"

import Link from "next/link"
import { Play, Check, Gift } from "lucide-react"
import { TopicWithProgress } from "@/lib/api"

interface RoadmapNodeProps {
  topic: TopicWithProgress
  position: "left" | "right" | "center"
  subjectColor: string
  subjectGradient: string
  chapterName?: string
  level?: number
}

function getStars(quizBestScore: number, totalQuestions: number): number {
  if (totalQuestions === 0) return 0
  const pct = (quizBestScore / totalQuestions) * 100
  if (pct >= 80) return 5
  if (pct >= 60) return 4
  if (pct >= 40) return 3
  if (pct >= 20) return 2
  if (pct > 0) return 1
  return 0
}

function getCompletionPercent(p: TopicWithProgress["progress"]): number {
  let total = 0
  if (p.learnDone) total += 25
  if (p.quizTotalQuestions > 0) total += (p.quizBestScore / p.quizTotalQuestions) * 25
  if (p.notesViewed) total += 25
  if (p.videoWatched) total += 25
  return Math.round(total)
}

function getNodeStatus(p: TopicWithProgress["progress"]): "complete" | "in-progress" | "upcoming" {
  const pct = getCompletionPercent(p)
  if (pct >= 100) return "complete"
  if (pct > 0) return "in-progress"
  return "upcoming"
}

export function RoadmapNode({ topic, position, subjectColor, subjectGradient, chapterName, level }: RoadmapNodeProps) {
  const status = getNodeStatus(topic.progress)
  const stars = getStars(topic.progress.quizBestScore, topic.progress.quizTotalQuestions)
  const completionPct = getCompletionPercent(topic.progress)

  const positionClass =
    position === "left" ? "mr-auto" :
    position === "right" ? "ml-auto" :
    "mx-auto"

  const nodeStateClass =
    status === "complete" ? "roadmap-node-complete" :
    status === "in-progress" ? "roadmap-node-current" :
    "roadmap-node-upcoming"

  return (
    <div className={`relative w-[280px] ${positionClass}`}>
      <Link
        href={`/roadmap/${topic.id}`}
        onClick={() => {
          try {
            sessionStorage.setItem(
              "roadmap_topic_" + topic.id,
              JSON.stringify({
                topicName: topic.name,
                chapterName: chapterName || "",
                level: level || 0,
                mcqCount: topic.mcqCount,
                progress: topic.progress,
              })
            )
          } catch { /* ignore */ }
        }}
      >
        <div
          className={`relative rounded-2xl overflow-hidden transition-all duration-300 hover:translate-y-[-4px] hover:shadow-xl cursor-pointer ${nodeStateClass}`}
        >
          {/* Gradient header */}
          <div
            className={`px-5 py-4 bg-gradient-to-br ${subjectGradient}`}
            style={{ borderBottom: `2px solid ${subjectColor}20` }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground text-sm truncate pr-2">
                {topic.name}
              </h3>
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform hover:scale-110"
                style={{ backgroundColor: subjectColor + "30" }}
              >
                {status === "complete" ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5" style={{ color: subjectColor }} />
                )}
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="px-5 py-3 bg-card/80 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-xs text-foreground/50">
                <span>{topic.lessonCount} Lessons</span>
                <span>{topic.mcqCount} MCQs</span>
              </div>
              {/* Star rating */}
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className={`text-xs ${i <= stars ? "text-amber-400" : "text-foreground/15"}`}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            {/* Progress bar (only for in-progress) */}
            {status === "in-progress" && (
              <div className="mt-2">
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-pink-500 transition-all duration-500"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
                <p className="text-[10px] text-foreground/40 mt-1 text-right">{completionPct}% complete</p>
              </div>
            )}
          </div>
        </div>
      </Link>

      {/* Gift icon for completed topics */}
      {status === "complete" && (
        <div className="flex justify-center mt-2">
          <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center">
            <Gift className="w-3.5 h-3.5 text-amber-400" />
          </div>
        </div>
      )}
    </div>
  )
}
