"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { SubjectPill } from "@/components/dashboard/SubjectPill"
import { academicApi, Subject, User } from "@/lib/api"
import { Sparkles, BookOpen, Brain, Trophy, Loader2, Map } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [userName, setUserName] = useState("")
  const [greeting, setGreeting] = useState("")

  useEffect(() => {
    // Set greeting based on time of day
    const hour = new Date().getHours()
    if (hour < 12) setGreeting("Good Morning")
    else if (hour < 17) setGreeting("Good Afternoon")
    else setGreeting("Good Evening")

    const fetchSubjects = async () => {
      // Get user data from localStorage
      const userDataStr = localStorage.getItem("user")
      if (!userDataStr) {
        setError("Please log in to view subjects")
        setLoading(false)
        return
      }

      try {
        const userData: User = JSON.parse(userDataStr)
        setUserName(userData.name || "Student")

        if (!userData.classId) {
          setError("No class assigned. Please update your profile.")
          setLoading(false)
          return
        }

        // Fetch subjects for the user's class
        const response = await academicApi.getSubjectsByClass(userData.classId)

        if (response.data) {
          setSubjects(response.data)
        } else {
          setError(response.error || "Failed to load subjects")
        }
      } catch {
        setError("Failed to load user data")
      }

      setLoading(false)
    }

    fetchSubjects()
  }, [])

  return (
    <DashboardLayout>
      <div className="p-8 min-h-full bg-gradient-to-br from-background via-background to-secondary/20">
        {/* Welcome Section */}
        <div className="welcome-gradient p-8 mb-8 animate-fade-in">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-foreground/60 text-sm mb-1">{greeting}</p>
              <h1 className="text-4xl font-bold mb-2">
                Welcome back, <span className="gradient-text">{userName}</span>!
              </h1>
              <p className="text-foreground/60 max-w-md">
                Ready to learn something new today? Choose a subject below and start your learning journey.
              </p>
            </div>
            <div className="hidden lg:flex items-center gap-4">
              {/* Quick stats */}
              <div className="glass-card p-4 rounded-xl text-center min-w-[100px]">
                <BookOpen className="w-6 h-6 text-primary mx-auto mb-2" />
                <p className="text-2xl font-bold text-foreground">{subjects.length}</p>
                <p className="text-xs text-foreground/50">Subjects</p>
              </div>
              <div className="glass-card p-4 rounded-xl text-center min-w-[100px]">
                <Brain className="w-6 h-6 text-purple-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-foreground">AI</p>
                <p className="text-xs text-foreground/50">Powered</p>
              </div>
              <div className="glass-card p-4 rounded-xl text-center min-w-[100px]">
                <Trophy className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-foreground">24/7</p>
                <p className="text-xs text-foreground/50">Learning</p>
              </div>
            </div>
          </div>
        </div>

        {/* Subjects Header */}
        <div className="flex items-center gap-3 mb-6 animate-slide-up">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">Your Subjects</h2>
            <p className="text-sm text-foreground/50">Select a subject to start learning</p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-foreground/60">Loading your subjects...</p>
          </div>
        ) : error ? (
          <div className="p-6 bg-destructive/10 border border-destructive/30 rounded-xl animate-slide-up">
            <p className="text-destructive text-center">{error}</p>
          </div>
        ) : subjects.length === 0 ? (
          <div className="glass-card p-8 rounded-xl text-center animate-slide-up">
            <BookOpen className="w-12 h-12 text-foreground/30 mx-auto mb-4" />
            <p className="text-foreground/60 text-lg">No subjects available for your class.</p>
            <p className="text-foreground/40 text-sm mt-2">Please contact your administrator.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {subjects.map((subject, index) => (
              <SubjectPill key={subject.id} subject={subject} index={index} />
            ))}
          </div>
        )}

        {/* Roadmap CTA */}
        {!loading && subjects.length > 0 && (
          <div className="mt-8 animate-fade-in animation-delay-2">
            <Link
              href="/roadmap"
              className="flex items-center justify-center gap-3 mx-auto w-fit px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-purple-600 text-white font-medium hover:shadow-lg hover:shadow-primary/25 transition-all hover:translate-y-[-2px]"
            >
              <Map className="w-5 h-5" />
              <span>View Learning Roadmap</span>
            </Link>
            <p className="text-foreground/40 text-sm text-center mt-3">
              Follow your structured learning path with levels, quizzes & achievements
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
