"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { QuizInterface } from "@/components/quiz/QuizInterface"
import { QuizResults } from "@/components/quiz/QuizResults"
import { quizApi, QuizQuestion, QuizResult } from "@/lib/api"
import { XpToast } from "@/components/roadmap/XpToast"
import { Loader2, ArrowLeft, HelpCircle } from "lucide-react"

type QuizState = "loading" | "ready" | "in-progress" | "submitting" | "results" | "error" | "empty"

export default function QuizPage() {
  const params = useParams()
  const router = useRouter()
  const topicId = params.topicId as string

  const [state, setState] = useState<QuizState>("loading")
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [score, setScore] = useState(0)
  const [total, setTotal] = useState(0)
  const [results, setResults] = useState<QuizResult[]>([])
  const [error, setError] = useState("")
  const [topicName, setTopicName] = useState("Quiz")
  const [showXpToast, setShowXpToast] = useState(false)

  useEffect(() => {
    // Get topic name from sessionStorage
    const cached = sessionStorage.getItem("roadmap_topic_" + topicId)
    if (cached) {
      try {
        const data = JSON.parse(cached)
        setTopicName(data.topicName || "Quiz")
      } catch { /* ignore */ }
    }

    fetchQuestions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId])

  const fetchQuestions = async () => {
    setState("loading")
    const res = await quizApi.getQuestions(topicId)
    if (res.data && res.data.length > 0) {
      setQuestions(res.data)
      setState("ready")
    } else if (res.data && res.data.length === 0) {
      setState("empty")
    } else {
      setError(res.error || "Failed to load quiz questions")
      setState("error")
    }
  }

  const handleStart = () => {
    setState("in-progress")
  }

  const handleComplete = async (answers: { questionId: string; selectedOption: string }[]) => {
    setState("submitting")
    const res = await quizApi.submitQuiz(topicId, answers)
    if (res.data) {
      setScore(res.data.score)
      setTotal(res.data.total)
      setResults(res.data.results)
      setState("results")
      setShowXpToast(true)
    } else {
      setError(res.error || "Failed to submit quiz")
      setState("error")
    }
  }

  const handleRetry = () => {
    setScore(0)
    setTotal(0)
    setResults([])
    setState("ready")
  }

  const handleBack = () => {
    router.push(`/roadmap/${topicId}`)
  }

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col bg-gradient-to-br from-background via-background to-secondary/20">
        {/* Header (shown when not in quiz) */}
        {state !== "in-progress" && (
          <div className="px-6 py-4 border-b border-border shrink-0">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-accent transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-foreground/60" />
              </button>
              <div>
                <h1 className="text-lg font-bold text-foreground">Quiz</h1>
                <p className="text-xs text-foreground/40">{topicName}</p>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-h-0">
          {state === "loading" && (
            <div className="flex flex-col items-center justify-center h-full">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-3" />
              <p className="text-sm text-foreground/50">Loading quiz...</p>
            </div>
          )}

          {state === "empty" && (
            <div className="flex flex-col items-center justify-center h-full px-6">
              <HelpCircle className="w-12 h-12 text-foreground/15 mb-4" />
              <h2 className="text-lg font-semibold text-foreground mb-1">No Quiz Available Yet</h2>
              <p className="text-sm text-foreground/40 text-center max-w-sm mb-6">
                Quiz questions will be available once the admin uploads textbook content for this topic.
              </p>
              <button
                onClick={handleBack}
                className="px-5 py-2.5 rounded-xl bg-secondary text-foreground/70 hover:bg-accent transition-colors text-sm font-medium"
              >
                Back to Topic
              </button>
            </div>
          )}

          {state === "error" && (
            <div className="flex flex-col items-center justify-center h-full px-6">
              <div className="p-6 bg-destructive/10 border border-destructive/30 rounded-xl text-center max-w-sm">
                <p className="text-sm text-destructive mb-3">{error}</p>
                <button
                  onClick={fetchQuestions}
                  className="px-4 py-2 rounded-lg bg-destructive/20 text-destructive text-sm hover:bg-destructive/30 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {state === "ready" && (
            <div className="flex flex-col items-center justify-center h-full px-6">
              <div className="glass-card rounded-2xl p-8 max-w-sm w-full text-center">
                <div className="w-16 h-16 rounded-2xl bg-pink-500/20 flex items-center justify-center mx-auto mb-4">
                  <HelpCircle className="w-8 h-8 text-pink-400" />
                </div>
                <h2 className="text-xl font-bold text-foreground mb-1">Ready to Quiz?</h2>
                <p className="text-sm text-foreground/40 mb-2">{topicName}</p>
                <p className="text-sm text-foreground/50 mb-6">{questions.length} questions</p>

                <button
                  onClick={handleStart}
                  className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-purple-600 text-white font-medium hover:shadow-lg hover:shadow-primary/25 transition-all"
                >
                  Start Quiz
                </button>
              </div>
            </div>
          )}

          {state === "submitting" && (
            <div className="flex flex-col items-center justify-center h-full">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-3" />
              <p className="text-sm text-foreground/50">Checking your answers...</p>
            </div>
          )}

          {state === "in-progress" && (
            <QuizInterface
              questions={questions}
              onComplete={handleComplete}
            />
          )}

          {state === "results" && (
            <QuizResults
              score={score}
              total={total}
              results={results}
              onRetry={handleRetry}
              onBack={handleBack}
              xpEarned={20}
            />
          )}
        </div>
      </div>

      {/* XP Toast */}
      <XpToast
        xp={20}
        activity="Quiz completed"
        show={showXpToast}
        onDone={() => setShowXpToast(false)}
      />
    </DashboardLayout>
  )
}
