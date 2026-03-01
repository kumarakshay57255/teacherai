"use client"

import { useState, useEffect } from "react"
import { AIAvatar } from "./AIAvatar"
import { MessageList } from "./MessageList"
import { MessageInput } from "./MessageInput"
import { academicApi, tutorApi, Topic, Subject, User } from "@/lib/api"
import { BookOpen, ChevronRight, Sparkles, ArrowLeft, GraduationCap, Loader2 } from "lucide-react"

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
    })

    if (response.data) {
      setSessionId(response.data.id)
      // Add welcome message
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: `Hello! I'm your AI tutor for ${selectedSubject.name}. I'll help you learn about "${topic.name}". Feel free to ask me any questions!`,
          createdAt: new Date(),
        },
      ])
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
    setError("")

    // Send message to API
    const response = await tutorApi.sendMessage({
      sessionId,
      content,
    })

    if (response.data) {
      // Add AI response
      const aiMessage: Message = {
        id: response.data.tutorMessage.id,
        role: "assistant",
        content: response.data.tutorMessage.content,
        createdAt: new Date(response.data.tutorMessage.createdAt),
      }
      setMessages((prev) => [...prev, aiMessage])
    } else {
      setError(response.error || "Failed to get response")
      // Remove the user message if API failed
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id))
    }

    setLoading(false)
  }

  // If no subject selected, show subject selection
  if (!selectedSubject) {
    return (
      <div className="flex items-center justify-center h-full bg-gradient-to-br from-background via-secondary/30 to-background">
        <div className="w-full max-w-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold gradient-text mb-2">Select a Subject</h2>
            <p className="text-foreground/60">Choose what you want to learn today</p>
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
            <div className="space-y-3">
              {subjects.map((subject, index) => {
                const style = getSubjectStyle(subject.name)
                return (
                  <button
                    key={subject.id}
                    onClick={() => handleSubjectSelect(subject)}
                    className="w-full selection-card flex items-center gap-4 text-left group animate-slide-up"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-transform group-hover:scale-110"
                      style={{ backgroundColor: style.color + "20" }}
                    >
                      {style.icon}
                    </div>
                    <div className="flex-1">
                      <span className="font-medium text-foreground">{subject.name}</span>
                      <p className="text-xs text-foreground/50">Click to select topic</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-foreground/30 group-hover:text-primary transition-colors" />
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  // If subject selected but no topic, show topic selection
  if (!selectedTopic) {
    const subjectStyle = getSubjectStyle(selectedSubject.name)
    return (
      <div className="flex items-center justify-center h-full bg-gradient-to-br from-background via-secondary/30 to-background">
        <div className="w-full max-w-lg p-8">
          {/* Back button and header */}
          <button
            onClick={() => setSelectedSubject(null)}
            className="flex items-center gap-2 text-foreground/60 hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to subjects</span>
          </button>

          {/* Subject header */}
          <div className="text-center mb-8">
            <div
              className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
              style={{ backgroundColor: subjectStyle.color + "30" }}
            >
              {subjectStyle.icon}
            </div>
            <h2 className="text-3xl font-bold gradient-text mb-2">{selectedSubject.name}</h2>
            <p className="text-foreground/60">Select a topic to start learning</p>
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
            <div className="space-y-3 max-h-[400px] overflow-y-auto chat-scroll pr-2">
              {topics.map((topic, index) => (
                <button
                  key={topic.id}
                  onClick={() => handleTopicSelect(topic)}
                  className="w-full selection-card flex items-center gap-4 text-left group animate-slide-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                  disabled={loading}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ backgroundColor: subjectStyle.color + "20" }}
                  >
                    <Sparkles className="w-5 h-5" style={{ color: subjectStyle.color }} />
                  </div>
                  <div className="flex-1">
                    <span className="font-medium text-foreground">{topic.name}</span>
                  </div>
                  {loading ? (
                    <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-foreground/30 group-hover:text-primary transition-colors" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // Chat interface
  const chatSubjectStyle = getSubjectStyle(selectedSubject.name)

  return (
    <div className="flex h-full">
      {/* AI Avatar Section */}
      <div className="w-1/2 border-r border-border">
        <AIAvatar isActive={loading} subject={selectedSubject.name} />
      </div>

      {/* Chat Section */}
      <div className="w-1/2 flex flex-col bg-gradient-to-b from-background to-secondary/20">
        {/* Enhanced chat header */}
        <div className="p-4 border-b border-border glass">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              style={{ backgroundColor: chatSubjectStyle.color + "20" }}
            >
              {chatSubjectStyle.icon}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-foreground">
                {selectedSubject.name} Tutor
              </h2>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">
                  <GraduationCap className="w-3 h-3" />
                  {selectedTopic.name}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} />
              <span className="text-xs text-foreground/50">
                {loading ? 'Thinking...' : 'Online'}
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-3 mx-4 mt-4 bg-destructive/10 border border-destructive/30 rounded-xl animate-slide-up">
            <p className="text-sm text-destructive">{error}</p>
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
