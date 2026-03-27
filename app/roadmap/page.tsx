"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { SubjectTabs } from "@/components/roadmap/SubjectTabs"
import { RoadmapPath } from "@/components/roadmap/RoadmapPath"
import { AchievementsList } from "@/components/roadmap/AchievementsList"
import { DailyGoal } from "@/components/roadmap/DailyGoal"
import { OverallProgressWidget } from "@/components/roadmap/OverallProgress"
import {
  academicApi,
  progressApi,
  Subject,
  RoadmapData,
  GamificationStats,
  OverallProgress,
  User,
} from "@/lib/api"
import { Loader2, Map } from "lucide-react"

// Map subject names to colors/gradients (matches SubjectPill)
const subjectStyles: Record<string, { color: string; gradient: string }> = {
  mathematics: { color: "#8b5cf6", gradient: "from-violet-500/20 to-purple-600/20" },
  maths: { color: "#8b5cf6", gradient: "from-violet-500/20 to-purple-600/20" },
  math: { color: "#8b5cf6", gradient: "from-violet-500/20 to-purple-600/20" },
  science: { color: "#10b981", gradient: "from-emerald-500/20 to-green-600/20" },
  english: { color: "#f59e0b", gradient: "from-amber-500/20 to-orange-600/20" },
  hindi: { color: "#ef4444", gradient: "from-red-500/20 to-rose-600/20" },
  physics: { color: "#ec4899", gradient: "from-pink-500/20 to-rose-600/20" },
  chemistry: { color: "#06b6d4", gradient: "from-cyan-500/20 to-teal-600/20" },
  biology: { color: "#22c55e", gradient: "from-green-500/20 to-emerald-600/20" },
  computer: { color: "#6366f1", gradient: "from-indigo-500/20 to-violet-600/20" },
  history: { color: "#ef4444", gradient: "from-red-500/20 to-orange-600/20" },
  geography: { color: "#3b82f6", gradient: "from-blue-500/20 to-cyan-600/20" },
}

function getSubjectStyle(name: string): { color: string; gradient: string } {
  const lower = name.toLowerCase()
  for (const [key, style] of Object.entries(subjectStyles)) {
    if (lower.includes(key) || key.includes(lower)) return style
  }
  return { color: "#7c3aed", gradient: "from-primary/20 to-purple-600/20" }
}

function getEmptyStats(): GamificationStats {
  return {
    totalXp: 0,
    todayXp: 0,
    dailyGoal: 200,
    streak: 0,
    weeklyXp: [0, 0, 0, 0, 0, 0, 0],
    achievements: [],
  }
}

function getEmptyOverall(): OverallProgress {
  return {
    totalTopics: 0,
    learnCompleted: 0,
    quizCompleted: 0,
    notesCompleted: 0,
    videoCompleted: 0,
  }
}

export default function RoadmapPage() {
  return (
    <Suspense fallback={
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </DashboardLayout>
    }>
      <RoadmapContent />
    </Suspense>
  )
}

function RoadmapContent() {
  const searchParams = useSearchParams()
  const initialSubjectId = searchParams.get("subject")

  const [subjects, setSubjects] = useState<Subject[]>([])
  const [activeSubject, setActiveSubject] = useState<Subject | null>(null)
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null)
  const [stats, setStats] = useState<GamificationStats | null>(null)
  const [overall, setOverall] = useState<OverallProgress | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Fetch subjects on mount
  useEffect(() => {
    const fetchSubjects = async () => {
      const userDataStr = localStorage.getItem("user")
      if (!userDataStr) {
        setError("Please log in to view your roadmap")
        setLoading(false)
        return
      }

      try {
        const userData: User = JSON.parse(userDataStr)
        if (!userData.classId) {
          setError("No class assigned. Please update your profile in Settings.")
          setLoading(false)
          return
        }

        const res = await academicApi.getSubjectsByClass(userData.classId)
        if (res.data && res.data.length > 0) {
          setSubjects(res.data)
          // Auto-select subject from URL or first
          const target = initialSubjectId
            ? res.data.find((s) => s.id === initialSubjectId) || res.data[0]
            : res.data[0]
          setActiveSubject(target)
        } else {
          setError("No subjects available for your class.")
        }
      } catch {
        setError("Failed to load subjects")
      }
      setLoading(false)
    }

    fetchSubjects()
  }, [initialSubjectId])

  // Fetch roadmap + stats when subject changes
  useEffect(() => {
    if (!activeSubject) return

    const fetchRoadmap = async () => {
      setLoading(true)
      setError("")

      // Try real API first, fall back to mock
      const [roadmapRes, statsRes, overallRes] = await Promise.all([
        progressApi.getRoadmap(activeSubject.id),
        progressApi.getStats(),
        progressApi.getOverallProgress(activeSubject.id),
      ])

      if (roadmapRes.data) {
        setRoadmap(roadmapRes.data)
      } else {
        // No chapters yet — show empty roadmap
        setRoadmap({ subjectId: activeSubject.id, subjectName: activeSubject.name, chapters: [] })
      }

      setStats(statsRes.data || getEmptyStats())
      setOverall(overallRes.data || getEmptyOverall())
      setLoading(false)
    }

    fetchRoadmap()
  }, [activeSubject])

  const style = activeSubject ? getSubjectStyle(activeSubject.name) : { color: "#7c3aed", gradient: "from-primary/20 to-purple-600/20" }

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col bg-gradient-to-br from-background via-background to-secondary/20">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
              <Map className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Learning Roadmap</h1>
              <p className="text-sm text-foreground/50">Your path to mastery</p>
            </div>
          </div>

          {subjects.length > 0 && activeSubject && (
            <SubjectTabs
              subjects={subjects}
              activeSubjectId={activeSubject.id}
              onSelect={setActiveSubject}
            />
          )}
        </div>

        {/* Main content */}
        {error ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="p-6 bg-destructive/10 border border-destructive/30 rounded-xl">
              <p className="text-destructive text-center">{error}</p>
            </div>
          </div>
        ) : loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
              <p className="text-foreground/50 text-sm">Loading roadmap...</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* Left: Roadmap path (65%) */}
            <div className="flex-[65] overflow-y-auto roadmap-scroll px-6 pb-8">
              {roadmap && roadmap.chapters.length > 0 ? (
                <RoadmapPath
                  chapters={roadmap.chapters}
                  subjectColor={style.color}
                  subjectGradient={style.gradient}
                />
              ) : roadmap ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-16">
                  <Map className="w-12 h-12 text-foreground/20 mb-4" />
                  <p className="text-foreground/50 text-lg font-medium">No chapters yet</p>
                  <p className="text-foreground/30 text-sm mt-1">The admin needs to add chapters and topics for this subject.</p>
                </div>
              ) : null}
            </div>

            {/* Right: Stats sidebar (35%) */}
            <div className="flex-[35] border-l border-border overflow-y-auto roadmap-scroll px-5 py-6 space-y-5 hidden lg:block">
              {stats && (
                <>
                  <AchievementsList achievements={stats.achievements} />
                  <DailyGoal
                    todayXp={stats.todayXp}
                    dailyGoal={stats.dailyGoal}
                    streak={stats.streak}
                    weeklyXp={stats.weeklyXp}
                  />
                </>
              )}
              {overall && <OverallProgressWidget progress={overall} />}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
