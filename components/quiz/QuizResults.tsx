"use client"

import { QuizResult } from "@/lib/api"
import { Trophy, RotateCcw, ArrowLeft, Check, X, ChevronDown, ChevronUp } from "lucide-react"
import { useState } from "react"

interface QuizResultsProps {
  score: number
  total: number
  results: QuizResult[]
  onRetry: () => void
  onBack: () => void
  xpEarned: number
}

function getGrade(score: number, total: number) {
  const pct = (score / total) * 100
  if (pct >= 90) return { label: "Excellent!", emoji: "🌟", color: "#22c55e" }
  if (pct >= 70) return { label: "Great Job!", emoji: "🎉", color: "#3b82f6" }
  if (pct >= 50) return { label: "Good Effort!", emoji: "💪", color: "#f59e0b" }
  if (pct >= 30) return { label: "Keep Trying!", emoji: "📚", color: "#f97316" }
  return { label: "Don't Give Up!", emoji: "🔥", color: "#ef4444" }
}

export function QuizResults({ score, total, results, onRetry, onBack, xpEarned }: QuizResultsProps) {
  const [showDetails, setShowDetails] = useState(false)
  const grade = getGrade(score, total)
  const pct = Math.round((score / total) * 100)

  // Stars (same logic as roadmap)
  const stars = pct >= 80 ? 5 : pct >= 60 ? 4 : pct >= 40 ? 3 : pct >= 20 ? 2 : pct > 0 ? 1 : 0

  return (
    <div className="flex flex-col items-center h-full overflow-y-auto chat-scroll">
      {/* Score section */}
      <div className="flex flex-col items-center pt-10 pb-6 px-6 w-full max-w-md">
        {/* Emoji */}
        <div className="text-6xl mb-4 score-pop">{grade.emoji}</div>

        {/* Grade label */}
        <h1 className="text-2xl font-bold text-foreground mb-1">{grade.label}</h1>
        <p className="text-sm text-foreground/50 mb-6">You scored {score} out of {total}</p>

        {/* Score ring */}
        <div className="relative w-32 h-32 mb-4">
          <svg width={128} height={128} className="-rotate-90">
            <circle cx={64} cy={64} r={56} fill="none" strokeWidth={8} className="progress-ring-bg" />
            <circle
              cx={64} cy={64} r={56}
              fill="none" strokeWidth={8} strokeLinecap="round"
              stroke={grade.color}
              strokeDasharray={2 * Math.PI * 56}
              strokeDashoffset={2 * Math.PI * 56 * (1 - pct / 100)}
              className="progress-ring-fill"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-bold text-foreground">{pct}%</span>
          </div>
        </div>

        {/* Stars */}
        <div className="flex gap-1 mb-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <span key={i} className={`text-xl ${i <= stars ? "text-amber-400" : "text-foreground/15"}`}>★</span>
          ))}
        </div>

        {/* XP earned */}
        <div className="px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-400 text-xs font-medium mb-8">
          +{xpEarned} XP earned
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 w-full">
          <button
            onClick={onBack}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-secondary text-foreground/70 hover:bg-accent transition-colors font-medium text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <button
            onClick={onRetry}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-primary to-purple-600 text-white hover:shadow-lg hover:shadow-primary/25 transition-all font-medium text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>

      {/* Detailed results toggle */}
      <div className="w-full max-w-md px-6 pb-8">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full flex items-center justify-between px-4 py-3 rounded-xl glass-card text-sm text-foreground/60 hover:text-foreground transition-colors"
        >
          <span>View Answer Details</span>
          {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showDetails && (
          <div className="mt-3 space-y-3">
            {results.map((r, i) => (
              <div
                key={r.questionId}
                className={`p-4 rounded-xl border ${
                  r.isCorrect ? "bg-green-500/5 border-green-500/20" : "bg-red-500/5 border-red-500/20"
                }`}
              >
                <div className="flex items-start gap-2 mb-2">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    r.isCorrect ? "bg-green-500" : "bg-red-500"
                  }`}>
                    {r.isCorrect ? <Check className="w-3 h-3 text-white" /> : <X className="w-3 h-3 text-white" />}
                  </div>
                  <span className="text-xs text-foreground/50">Question {i + 1}</span>
                </div>

                {!r.isCorrect && (
                  <div className="ml-7 text-xs space-y-1">
                    <p className="text-red-400">Your answer: {r.selectedOption}</p>
                    <p className="text-green-400">Correct answer: {r.correctOption}</p>
                  </div>
                )}

                {r.explanation && (
                  <p className="ml-7 mt-2 text-xs text-foreground/40 leading-relaxed">{r.explanation}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
