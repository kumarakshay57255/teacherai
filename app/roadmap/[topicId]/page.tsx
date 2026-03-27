"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { ActivityCard } from "@/components/roadmap/ActivityCard"
import { ProgressRing } from "@/components/roadmap/ProgressRing"
import { NotesPanel } from "@/components/roadmap/NotesPanel"
import { VideoPlayer } from "@/components/roadmap/VideoPlayer"
import { XpToast } from "@/components/roadmap/XpToast"
import { progressApi } from "@/lib/api"
import { BookOpen, HelpCircle, FileText, Video, ArrowLeft, Loader2, Star } from "lucide-react"

export default function TopicHubPage() {
  const params = useParams()
  const router = useRouter()
  const topicId = params.topicId as string

  const [topicName, setTopicName] = useState("")
  const [chapterName, setChapterName] = useState("")
  const [level, setLevel] = useState(0)
  const [progress, setProgress] = useState({
    learnDone: false,
    quizBestScore: 0,
    quizTotalQuestions: 0,
    notesViewed: false,
    videoWatched: false,
    xpEarned: 0,
  })
  const [mcqCount, setMcqCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showNotes, setShowNotes] = useState(false)
  const [showVideo, setShowVideo] = useState(false)
  const [xpToast, setXpToast] = useState<{ xp: number; activity: string; show: boolean }>({ xp: 0, activity: "", show: false })

  const showXp = useCallback((xp: number, activity: string) => {
    setXpToast({ xp, activity, show: true })
  }, [])

  useEffect(() => {
    // Try to get topic info from the roadmap data stored in sessionStorage
    const cached = sessionStorage.getItem("roadmap_topic_" + topicId)
    if (cached) {
      try {
        const data = JSON.parse(cached)
        setTopicName(data.topicName || "Topic")
        setChapterName(data.chapterName || "")
        setLevel(data.level || 0)
        setMcqCount(data.mcqCount || 0)
        setProgress(data.progress || progress)
      } catch { /* ignore */ }
    } else {
      setTopicName("Topic")
    }
    setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId])

  const completionPct = (() => {
    let total = 0
    if (progress.learnDone) total += 25
    if (progress.quizTotalQuestions > 0) total += (progress.quizBestScore / progress.quizTotalQuestions) * 25
    if (progress.notesViewed) total += 25
    if (progress.videoWatched) total += 25
    return Math.round(total)
  })()

  const stars = (() => {
    if (progress.quizTotalQuestions === 0) return 0
    const pct = (progress.quizBestScore / progress.quizTotalQuestions) * 100
    if (pct >= 80) return 5
    if (pct >= 60) return 4
    if (pct >= 40) return 3
    if (pct >= 20) return 2
    if (pct > 0) return 1
    return 0
  })()

  const handleLearn = () => {
    // Navigate to tutor with topic pre-selected
    router.push(`/tutor?topicId=${topicId}&topicName=${encodeURIComponent(topicName)}`)
  }

  const handleQuiz = () => {
    router.push(`/roadmap/${topicId}/quiz`)
  }

  const handleNotesViewed = () => {
    if (!progress.notesViewed) {
      setProgress((p) => ({ ...p, notesViewed: true, xpEarned: p.xpEarned + 5 }))
      progressApi.updateActivity(topicId, "notes")
      showXp(5, "Notes viewed")
    }
  }

  const handleVideoWatched = () => {
    if (!progress.videoWatched) {
      setProgress((p) => ({ ...p, videoWatched: true, xpEarned: p.xpEarned + 5 }))
      progressApi.updateActivity(topicId, "video")
      showXp(5, "Video watched")
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="h-full overflow-y-auto bg-gradient-to-br from-background via-background to-secondary/20 chat-scroll">
        <div className="max-w-2xl mx-auto px-6 py-8">
          {/* Back button */}
          <button
            onClick={() => router.push("/roadmap")}
            className="flex items-center gap-2 text-foreground/50 hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to Roadmap</span>
          </button>

          {/* Topic header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-foreground mb-1">{topicName}</h1>
              <div className="flex items-center gap-2">
                {level > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/15 text-primary">
                    Level {level}
                  </span>
                )}
                {chapterName && (
                  <span className="text-xs text-foreground/40">{chapterName}</span>
                )}
              </div>
              {/* Stars */}
              <div className="flex gap-0.5 mt-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i <= stars ? "text-amber-400 fill-amber-400" : "text-foreground/15"}`}
                  />
                ))}
              </div>
            </div>
            <ProgressRing percentage={completionPct} size={80} strokeWidth={6} />
          </div>

          {/* Activity cards grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <ActivityCard
              icon={BookOpen}
              title="Learn"
              subtitle="AI Tutor lesson"
              status={progress.learnDone ? "done" : "new"}
              xp={10}
              color="#7c3aed"
              onClick={handleLearn}
            />
            <ActivityCard
              icon={HelpCircle}
              title="Quiz"
              subtitle={mcqCount > 0 ? `${mcqCount} MCQs` : "MCQs"}
              status={
                progress.quizBestScore > 0
                  ? progress.quizBestScore >= progress.quizTotalQuestions
                    ? "done"
                    : "in-progress"
                  : "new"
              }
              xp={20}
              color="#ec4899"
              onClick={handleQuiz}
            />
            <ActivityCard
              icon={FileText}
              title="Notes"
              subtitle="Quick summary"
              status={progress.notesViewed ? "done" : "new"}
              xp={5}
              color="#f59e0b"
              onClick={() => setShowNotes(true)}
            />
            <ActivityCard
              icon={Video}
              title="Video"
              subtitle="Watch lesson"
              status={progress.videoWatched ? "done" : "new"}
              xp={5}
              color="#22c55e"
              onClick={() => setShowVideo(true)}
            />
          </div>

          {/* Progress breakdown */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="text-xs font-bold text-foreground/50 uppercase tracking-wider mb-4">Progress Breakdown</h3>
            <div className="space-y-3">
              {[
                { name: "Learn", done: progress.learnDone, color: "#7c3aed" },
                { name: "Quiz", done: progress.quizBestScore > 0, pct: progress.quizTotalQuestions > 0 ? (progress.quizBestScore / progress.quizTotalQuestions) * 100 : 0, color: "#ec4899" },
                { name: "Notes", done: progress.notesViewed, color: "#f59e0b" },
                { name: "Video", done: progress.videoWatched, color: "#22c55e" },
              ].map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  <span className="text-xs text-foreground/60 w-12">{item.name}</span>
                  <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.done ? (item.pct !== undefined ? item.pct : 100) : 0}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                  <span className="text-xs text-foreground/40 w-8 text-right">
                    {item.done ? (item.pct !== undefined ? `${Math.round(item.pct)}%` : "✓") : "—"}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
              <span className="text-xs text-foreground/40">Total XP earned</span>
              <span className="text-sm font-bold text-amber-400">{progress.xpEarned} XP</span>
            </div>
          </div>
        </div>
      </div>

      {/* Notes modal */}
      {showNotes && (
        <NotesPanel
          topicId={topicId}
          topicName={topicName}
          onClose={() => setShowNotes(false)}
          onViewed={handleNotesViewed}
        />
      )}

      {/* Video modal */}
      {showVideo && (
        <VideoPlayer
          topicName={topicName}
          onClose={() => setShowVideo(false)}
          onWatched={handleVideoWatched}
        />
      )}

      {/* XP Toast */}
      <XpToast
        xp={xpToast.xp}
        activity={xpToast.activity}
        show={xpToast.show}
        onDone={() => setXpToast((t) => ({ ...t, show: false }))}
      />
    </DashboardLayout>
  )
}
