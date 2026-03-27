"use client"

import { useState, useEffect } from "react"
import { QuizQuestion } from "@/lib/api"
import { Check, X, ArrowRight, Clock } from "lucide-react"

interface QuizInterfaceProps {
  questions: QuizQuestion[]
  onComplete: (answers: { questionId: string; selectedOption: string }[]) => void
}

export function QuizInterface({ questions, onComplete }: QuizInterfaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [correctOption, setCorrectOption] = useState<string | null>(null)
  const [answers, setAnswers] = useState<{ questionId: string; selectedOption: string }[]>([])
  const [startTime] = useState(Date.now())
  const [elapsed, setElapsed] = useState(0)

  const question = questions[currentIndex]
  const isLast = currentIndex === questions.length - 1

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)
    return () => clearInterval(timer)
  }, [startTime])

  const formatTime = (s: number) => {
    const min = Math.floor(s / 60)
    const sec = s % 60
    return `${min}:${sec.toString().padStart(2, "0")}`
  }

  const handleSelect = (key: string) => {
    if (showFeedback) return
    setSelectedOption(key)
  }

  const handleConfirm = () => {
    if (!selectedOption || !question) return

    // For now, we don't know the correct answer until submission
    // Show selected state and move on
    const newAnswers = [...answers, { questionId: question.id, selectedOption }]
    setAnswers(newAnswers)

    if (isLast) {
      onComplete(newAnswers)
    } else {
      setSelectedOption(null)
      setShowFeedback(false)
      setCorrectOption(null)
      setCurrentIndex((i) => i + 1)
    }
  }

  if (!question) return null

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">
            Question {currentIndex + 1}
            <span className="text-foreground/40"> / {questions.length}</span>
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-foreground/50">
          <Clock className="w-3.5 h-3.5" />
          <span className="text-xs font-mono">{formatTime(elapsed)}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-secondary">
        <div
          className="h-full bg-gradient-to-r from-primary to-pink-500 transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question content */}
      <div className="flex-1 overflow-y-auto px-6 py-6 chat-scroll">
        {/* Question text */}
        <h2 className="text-lg font-semibold text-foreground mb-6 leading-relaxed">
          {question.question}
        </h2>

        {/* Options */}
        <div className="space-y-3">
          {question.options.map((opt) => {
            const isSelected = selectedOption === opt.key
            const isCorrectAnswer = showFeedback && correctOption === opt.key
            const isWrong = showFeedback && isSelected && correctOption !== opt.key

            let optionClass = "glass-card"
            if (isCorrectAnswer) optionClass = "bg-green-500/15 border-green-500/50"
            else if (isWrong) optionClass = "bg-red-500/15 border-red-500/50 quiz-wrong"
            else if (isSelected) optionClass = "bg-primary/15 border-primary/50"

            return (
              <button
                key={opt.key}
                onClick={() => handleSelect(opt.key)}
                disabled={showFeedback}
                className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl border transition-all duration-200 text-left ${optionClass} ${
                  !showFeedback && !isSelected ? "hover:border-primary/40 hover:bg-primary/5" : ""
                }`}
              >
                {/* Option letter */}
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 transition-colors ${
                    isCorrectAnswer
                      ? "bg-green-500 text-white"
                      : isWrong
                      ? "bg-red-500 text-white"
                      : isSelected
                      ? "bg-primary text-white"
                      : "bg-secondary text-foreground/50"
                  }`}
                >
                  {isCorrectAnswer ? <Check className="w-4 h-4" /> : isWrong ? <X className="w-4 h-4" /> : opt.key}
                </div>

                {/* Option text */}
                <span className={`text-sm flex-1 ${isSelected ? "text-foreground" : "text-foreground/70"}`}>
                  {opt.text}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Bottom action */}
      <div className="px-6 py-4 border-t border-border shrink-0">
        <button
          onClick={handleConfirm}
          disabled={!selectedOption}
          className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
            selectedOption
              ? "bg-gradient-to-r from-primary to-purple-600 text-white hover:shadow-lg hover:shadow-primary/25"
              : "bg-secondary text-foreground/30 cursor-not-allowed"
          }`}
        >
          <span>{isLast ? "Submit Quiz" : "Next Question"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
