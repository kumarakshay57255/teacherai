"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { MessageList } from "./MessageList"
import { MessageInput } from "./MessageInput"
import { TeacherSelector } from "./TeacherSelector"
import { VisualCanvas } from "../visual/VisualCanvas"
import { academicApi, tutorApi, progressApi, Topic, Subject, User } from "@/lib/api"
import { Teacher, TeachingStyle } from "@/lib/teachers"
import type { VisualScene, AvatarState } from "@/lib/visual-types"
import { BookOpen, ChevronRight, Sparkles, ArrowLeft, GraduationCap, Loader2, User as UserIcon, UserX, GripVertical } from "lucide-react"
import { useLanguage } from "@/lib/i18n/LanguageProvider"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  createdAt: Date
}

interface ChatInterfaceProps {
  subjectId?: string
  subjectName?: string
}

// Map subject names to icons and colors
const subjectStyles: Record<string, { icon: string; color: string }> = {
  mathematics: { icon: "📐", color: "#8b5cf6" },
  maths: { icon: "📐", color: "#8b5cf6" },
  math: { icon: "📐", color: "#8b5cf6" },
  science: { icon: "🔬", color: "#10b981" },
  english: { icon: "📚", color: "#f59e0b" },
  hindi: { icon: "📖", color: "#ef4444" },
  history: { icon: "🏛️", color: "#ef4444" },
  geography: { icon: "🌍", color: "#3b82f6" },
  physics: { icon: "⚛️", color: "#ec4899" },
  chemistry: { icon: "🧪", color: "#06b6d4" },
  biology: { icon: "🧬", color: "#22c55e" },
  computer: { icon: "💻", color: "#6366f1" },
  default: { icon: "📘", color: "#7c3aed" },
}

function getSubjectStyle(name: string): { icon: string; color: string } {
  const lowerName = name.toLowerCase()
  if (subjectStyles[lowerName]) return subjectStyles[lowerName]
  for (const key of Object.keys(subjectStyles)) {
    if (lowerName.includes(key) || key.includes(lowerName)) {
      return subjectStyles[key]
    }
  }
  return subjectStyles.default
}

export function ChatInterface({ subjectId: initialSubjectId, subjectName: initialSubjectName }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [topics, setTopics] = useState<Topic[]>([])
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
  const [loadingTopics, setLoadingTopics] = useState(false)
  const [error, setError] = useState("")

  const [latestAiMessage, setLatestAiMessage] = useState<string | null>(null)
  const [learnTracked, setLearnTracked] = useState(false)
  const [currentScene, setCurrentScene] = useState<VisualScene | null>(null)
  const [avatarState, setAvatarState] = useState<AvatarState>("idle")
  const [visualLoading, setVisualLoading] = useState(false)
  const [avatarVideoUrl, setAvatarVideoUrl] = useState<string | null>(null)
  const [showAvatar, setShowAvatar] = useState(true)
  const [visualWidth, setVisualWidth] = useState(60) // percentage
  const isDraggingRef = useRef(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Language
  const { language, t } = useLanguage()

  // Teacher selection state (step 0)
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null)
  const [selectedStyle, setSelectedStyle] = useState<TeachingStyle | null>(null)

  // Subject selection state
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [selectedSubject, setSelectedSubject] = useState<{ id: string; name: string } | null>(
    initialSubjectId ? { id: initialSubjectId, name: initialSubjectName || "Subject" } : null
  )
  const [loadingSubjects, setLoadingSubjects] = useState(false)

  // Fetch subjects when no subject is provided
  useEffect(() => {
    if (initialSubjectId) return // Skip if subject already provided via URL

    const fetchSubjects = async () => {
      setLoadingSubjects(true)
      setError("")

      const userDataStr = localStorage.getItem("user")
      if (!userDataStr) {
        setError("Please log in to view subjects")
        setLoadingSubjects(false)
        return
      }

      try {
        const userData: User = JSON.parse(userDataStr)
        if (!userData.classId) {
          setError("No class assigned. Please update your profile in Settings.")
          setLoadingSubjects(false)
          return
        }

        const response = await academicApi.getSubjectsByClass(userData.classId)
        if (response.data) {
          setSubjects(response.data)
        } else {
          setError(response.error || "Failed to load subjects")
        }
      } catch {
        setError("Failed to load user data")
      }

      setLoadingSubjects(false)
    }

    fetchSubjects()
  }, [initialSubjectId])

  // Fetch topics when subject is selected
  useEffect(() => {
    if (!selectedSubject) return

    const fetchTopics = async () => {
      setLoadingTopics(true)
      setError("")
      const response = await academicApi.getTopicsBySubject(selectedSubject.id)
      if (response.data) {
        setTopics(response.data)
      } else {
        setError(response.error || "Failed to load topics")
      }
      setLoadingTopics(false)
    }

    fetchTopics()
  }, [selectedSubject])

  // Handle teacher + vibe selection (step 0 → step 1)
  const handleTeacherSelect = (teacher: Teacher, style: TeachingStyle) => {
    setSelectedTeacher(teacher)
    setSelectedStyle(style)
  }

  // Handle subject selection
  const handleSubjectSelect = (subject: Subject) => {
    setSelectedSubject({ id: subject.id, name: subject.name })
    setTopics([])
    setSelectedTopic(null)
  }

  // Create session and add welcome message when topic is selected
  const handleTopicSelect = async (topic: Topic) => {
    if (!selectedSubject) return

    setSelectedTopic(topic)
    setLoading(true)
    setError("")

    // Create a new tutoring session
    const response = await tutorApi.createSession({
      subjectId: selectedSubject.id,
      topicId: topic.id,
      teacherName: selectedTeacher?.name,
      teachingStyle: selectedStyle ?? undefined,
      teacherPersonality: selectedTeacher?.personality,
      teacherGender: selectedTeacher?.gender,
      language,
    })

    if (response.data) {
      setSessionId(response.data.id)
      const teacherGreeting = selectedTeacher
        ? `Hi! I'm ${selectedTeacher.name}, your ${selectedSubject.name} tutor. I'll be teaching you about "${topic.name}" in my own style. Let's dive in — what would you like to know?`
        : `Hello! I'm your AI tutor for ${selectedSubject.name}. I'll help you learn about "${topic.name}". Feel free to ask me any questions!`
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: teacherGreeting,
          createdAt: new Date(),
        },
      ])
      setLatestAiMessage(teacherGreeting)
    } else {
      setError(response.error || "Failed to create session")
    }

    setLoading(false)
  }

  const handleSendMessage = async (content: string) => {
    if (!sessionId) {
      setError("No active session. Please select a topic first.")
      return
    }

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      createdAt: new Date(),
    }
    setMessages((prev) => [...prev, userMessage])
    setLoading(true)
    setVisualLoading(true)
    setAvatarState("thinking")
    setAvatarVideoUrl(null)
    setError("")

    // Send message to API
    const response = await tutorApi.sendMessage({
      sessionId,
      content,
    })

    if (response.data) {
      const aiMessage: Message = {
        id: response.data.tutorMessage.id,
        role: "assistant",
        content: response.data.tutorMessage.content,
        createdAt: new Date(response.data.tutorMessage.createdAt),
      }
      setMessages((prev) => [...prev, aiMessage])
      setLatestAiMessage(response.data.tutorMessage.content)

      // Set visual scene if present
      if (response.data.visual) {
        setCurrentScene(response.data.visual as VisualScene)
      }

      // Set avatar video if present
      setAvatarVideoUrl(response.data.avatarVideo || null)

      // Track learn activity (once per session)
      if (!learnTracked && selectedTopic) {
        setLearnTracked(true)
        progressApi.updateActivity(selectedTopic.id, "learn").catch(() => {})
      }
    } else {
      setError(response.error || "Failed to get response")
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id))
    }

    setLoading(false)
    setVisualLoading(false)
  }

  // Callbacks for VisualCanvas (must be before early returns to maintain hooks order)
  const handleAvatarStateChange = useCallback((state: AvatarState) => {
    setAvatarState(state)
  }, [])

  const handleNarration = useCallback((_text: string) => {
    // TTS is handled by TeacherAvatar component
  }, [])

  // Resizable divider handlers (must be before early returns)
  const handleDividerMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    isDraggingRef.current = true
    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"

    const handleMouseMove = (ev: MouseEvent) => {
      if (!isDraggingRef.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const x = ev.clientX - rect.left
      const pct = Math.max(25, Math.min(80, (x / rect.width) * 100))
      setVisualWidth(pct)
    }

    const handleMouseUp = () => {
      isDraggingRef.current = false
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)
  }, [])

  // Step 0: Teacher selection (always shown first)
  if (!selectedTeacher || !selectedStyle) {
    return <TeacherSelector onSelect={handleTeacherSelect} />
  }

  // Step 1: Subject selection (if not pre-provided)
  if (!selectedSubject) {
    return (
      <div className="flex items-center justify-center h-full bg-gradient-to-br from-background via-secondary/30 to-background overflow-y-auto">
        <div className="w-full max-w-3xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
              <BookOpen className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-bold gradient-text mb-1">{t("tutor.selectSubject")}</h2>
            <p className="text-foreground/50 text-sm">{t("tutor.chooseWhatToLearn")}</p>
          </div>

          {loadingSubjects ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
              <p className="text-foreground/60">Loading subjects...</p>
            </div>
          ) : error ? (
            <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-xl">
              <p className="text-destructive text-center">{error}</p>
            </div>
          ) : subjects.length === 0 ? (
            <div className="glass-card p-6 rounded-xl text-center">
              <p className="text-foreground/60">No subjects available for your class.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {subjects.map((subject, index) => {
                const style = getSubjectStyle(subject.name)
                return (
                  <button
                    key={subject.id}
                    onClick={() => handleSubjectSelect(subject)}
                    className="flex flex-col items-center gap-3 p-5 rounded-2xl border border-border/50 bg-card/50 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 group animate-slide-up"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl transition-transform group-hover:scale-110"
                      style={{ backgroundColor: style.color + "20" }}
                    >
                      {style.icon}
                    </div>
                    <span className="font-medium text-sm text-foreground text-center leading-tight">{subject.name}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  // Step 2: Topic selection
  if (!selectedTopic) {
    const subjectStyle = getSubjectStyle(selectedSubject.name)
    return (
      <div className="flex items-center justify-center h-full bg-gradient-to-br from-background via-secondary/30 to-background overflow-y-auto">
        <div className="w-full max-w-3xl p-8">
          {/* Back button and header */}
          <button
            onClick={() => setSelectedSubject(null)}
            className="flex items-center gap-2 text-foreground/60 hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">{t("tutor.backToSubjects")}</span>
          </button>

          {/* Subject header */}
          <div className="text-center mb-8">
            <div
              className="w-14 h-14 mx-auto mb-3 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
              style={{ backgroundColor: subjectStyle.color + "30" }}
            >
              {subjectStyle.icon}
            </div>
            <h2 className="text-2xl font-bold gradient-text mb-1">{selectedSubject.name}</h2>
            <p className="text-foreground/50 text-sm">{t("tutor.selectTopic")}</p>
          </div>

          {loadingTopics ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
              <p className="text-foreground/60">Loading topics...</p>
            </div>
          ) : error ? (
            <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-xl">
              <p className="text-destructive text-center">{error}</p>
            </div>
          ) : topics.length === 0 ? (
            <div className="glass-card p-6 rounded-xl text-center">
              <p className="text-foreground/60">No topics available for this subject.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {topics.map((topic, index) => (
                <button
                  key={topic.id}
                  onClick={() => handleTopicSelect(topic)}
                  className="flex flex-col items-center gap-2 p-5 rounded-2xl border border-border/50 bg-card/50 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 group animate-slide-up text-center"
                  style={{ animationDelay: `${index * 0.05}s` }}
                  disabled={loading}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ backgroundColor: subjectStyle.color + "20" }}
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 text-primary animate-spin" />
                    ) : (
                      <Sparkles className="w-5 h-5" style={{ color: subjectStyle.color }} />
                    )}
                  </div>
                  <span className="font-medium text-sm text-foreground leading-tight">{topic.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // Step 3: Chat interface
  const chatSubjectStyle = getSubjectStyle(selectedSubject.name)

  return (
    <div ref={containerRef} className="flex h-full">
      {/* Visual Canvas Section — resizable */}
      <div
        className="border-r border-border p-3 flex flex-col"
        style={{ width: `${visualWidth}%` }}
      >
        <VisualCanvas
          scene={currentScene}
          isLoading={visualLoading}
          onAvatarStateChange={handleAvatarStateChange}
          onNarration={handleNarration}
          teacher={showAvatar ? selectedTeacher : null}
          teachingStyle={selectedStyle}
          language={language}
          avatarVideoUrl={showAvatar ? avatarVideoUrl : null}
        />
      </div>

      {/* Draggable Divider */}
      <div
        className="w-2 flex-shrink-0 cursor-col-resize flex items-center justify-center group hover:bg-primary/10 active:bg-primary/20 transition-colors relative z-20"
        onMouseDown={handleDividerMouseDown}
      >
        <div className="w-1 h-10 rounded-full bg-border group-hover:bg-primary/50 group-active:bg-primary transition-colors" />
      </div>

      {/* Chat Section — takes remaining width */}
      <div
        className="flex flex-col bg-gradient-to-b from-background to-secondary/20 min-w-0"
        style={{ width: `${100 - visualWidth}%` }}
      >
        {/* Chat header */}
        <div className="p-3 border-b border-border glass">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
              style={{ backgroundColor: chatSubjectStyle.color + "20" }}
            >
              {chatSubjectStyle.icon}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-bold text-foreground truncate">
                {selectedTeacher ? selectedTeacher.name : `${selectedSubject.name} Tutor`}
              </h2>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] bg-primary/10 text-primary">
                  <GraduationCap className="w-2.5 h-2.5" />
                  <span className="truncate max-w-[100px]">{selectedTopic.name}</span>
                </span>
                {selectedStyle && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-secondary text-foreground/60 hidden sm:inline">
                    {selectedStyle}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {/* Toggle teacher avatar */}
              <button
                onClick={() => setShowAvatar((prev) => !prev)}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                  showAvatar ? "bg-primary/20 text-primary" : "bg-secondary text-foreground/40 hover:text-foreground/60"
                }`}
                title={showAvatar ? "Hide teacher avatar" : "Show teacher avatar"}
              >
                {showAvatar ? <UserIcon className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
              </button>

              {/* Status dot */}
              <div className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} />
                <span className="text-[10px] text-foreground/50">
                  {loading ? t('tutor.thinking') : t('tutor.online')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-2 mx-3 mt-3 bg-destructive/10 border border-destructive/30 rounded-xl animate-slide-up">
            <p className="text-xs text-destructive">{error}</p>
          </div>
        )}

        <MessageList
          messages={messages}
          loading={loading}
          subjectName={selectedSubject.name}
          topicName={selectedTopic.name}
          onQuestionClick={handleSendMessage}
        />
        <MessageInput onSend={handleSendMessage} disabled={loading} />
      </div>
    </div>
  )
}
