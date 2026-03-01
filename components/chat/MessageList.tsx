"use client"

import { useEffect, useRef, useState, useCallback, useMemo } from "react"
import { Volume2, VolumeX, Loader2, Bot, User, Sparkles, MessageCircleQuestion } from "lucide-react"
import { voiceApi } from "@/lib/api"
import { getPredefinedQuestions, getRandomQuestions, PredefinedQuestion } from "@/lib/predefinedQuestions"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  createdAt: Date
}

interface MessageListProps {
  messages: Message[]
  loading: boolean
  subjectName?: string
  topicName?: string
  onQuestionClick?: (question: string) => void
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000/api"

// Cache for audio URLs to avoid duplicate API calls
const audioCache = new Map<string, string>()

// Simple markdown-like formatting for AI responses
function formatContent(content: string, isAI: boolean) {
  if (!isAI) return content

  // Split content into lines for processing
  const lines = content.split('\n')
  const formattedLines: React.ReactNode[] = []

  lines.forEach((line, lineIndex) => {
    // Handle bullet points
    if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
      formattedLines.push(
        <div key={lineIndex} className="flex items-start gap-2 my-1">
          <span className="text-primary mt-1">•</span>
          <span>{line.trim().substring(2)}</span>
        </div>
      )
    }
    // Handle numbered lists
    else if (/^\d+\.\s/.test(line.trim())) {
      const match = line.trim().match(/^(\d+)\.\s(.*)/)
      if (match) {
        formattedLines.push(
          <div key={lineIndex} className="flex items-start gap-2 my-1">
            <span className="text-primary font-semibold min-w-[20px]">{match[1]}.</span>
            <span>{match[2]}</span>
          </div>
        )
      }
    }
    // Handle headers (lines ending with :)
    else if (line.trim().endsWith(':') && line.trim().length < 50) {
      formattedLines.push(
        <div key={lineIndex} className="font-semibold text-primary/90 mt-3 mb-1">
          {line}
        </div>
      )
    }
    // Handle code blocks (lines with backticks or indented code)
    else if (line.includes('`')) {
      const parts = line.split(/(`[^`]+`)/)
      formattedLines.push(
        <div key={lineIndex} className="my-1">
          {parts.map((part, i) =>
            part.startsWith('`') && part.endsWith('`') ? (
              <code key={i} className="bg-background/50 px-1.5 py-0.5 rounded text-sm font-mono text-primary">
                {part.slice(1, -1)}
              </code>
            ) : (
              <span key={i}>{part}</span>
            )
          )}
        </div>
      )
    }
    // Handle bold text (**text**)
    else if (line.includes('**')) {
      const parts = line.split(/(\*\*[^*]+\*\*)/)
      formattedLines.push(
        <div key={lineIndex} className="my-1">
          {parts.map((part, i) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={i} className="font-semibold text-foreground">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <span key={i}>{part}</span>
            )
          )}
        </div>
      )
    }
    // Empty lines become spacing
    else if (line.trim() === '') {
      formattedLines.push(<div key={lineIndex} className="h-2" />)
    }
    // Regular text
    else {
      formattedLines.push(
        <div key={lineIndex} className="my-1">{line}</div>
      )
    }
  })

  return <div className="space-y-0.5">{formattedLines}</div>
}

export function MessageList({ messages, loading, subjectName, topicName, onQuestionClick }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null)
  const [loadingAudio, setLoadingAudio] = useState<string | null>(null)

  // Get suggested questions based on subject and topic
  const suggestedQuestions = useMemo(() => {
    if (!subjectName) return []
    const allQuestions = getPredefinedQuestions(subjectName, topicName)
    return getRandomQuestions(allQuestions, 3)
  }, [subjectName, topicName, messages.length]) // Refresh when new message is added

  // Check if we should show suggestions (after AI response, not loading)
  const showSuggestions = !loading && messages.length > 0 &&
    messages[messages.length - 1]?.role === "assistant" &&
    suggestedQuestions.length > 0 &&
    onQuestionClick

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, showSuggestions])

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  const playAudioFromUrl = useCallback((messageId: string, audioUrl: string) => {
    const audio = new Audio(audioUrl)
    audioRef.current = audio

    audio.onplay = () => {
      setPlayingMessageId(messageId)
      setLoadingAudio(null)
    }

    audio.onended = () => {
      setPlayingMessageId(null)
    }

    audio.onerror = () => {
      setPlayingMessageId(null)
      setLoadingAudio(null)
      console.error("Failed to play audio")
    }

    audio.play().catch((error) => {
      console.error("Failed to play audio:", error)
      setLoadingAudio(null)
    })
  }, [])

  const handlePlayAudio = useCallback(async (messageId: string, content: string) => {
    // If already playing this message, stop it
    if (playingMessageId === messageId) {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
      setPlayingMessageId(null)
      return
    }

    // Stop any currently playing audio
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }

    // Check cache first
    const cachedUrl = audioCache.get(messageId)
    if (cachedUrl) {
      playAudioFromUrl(messageId, cachedUrl)
      return
    }

    // If already loading this message, ignore
    if (loadingAudio === messageId) {
      return
    }

    setLoadingAudio(messageId)

    const response = await voiceApi.textToSpeech(content)

    if (response.data?.audioUrl) {
      // Construct full URL for audio
      const audioUrl = response.data.audioUrl.startsWith("http")
        ? response.data.audioUrl
        : `${API_URL.replace("/api", "")}${response.data.audioUrl}`

      // Cache the URL
      audioCache.set(messageId, audioUrl)

      playAudioFromUrl(messageId, audioUrl)
    } else {
      setLoadingAudio(null)
      console.error("Failed to get audio:", response.error)
    }
  }, [playingMessageId, loadingAudio, playAudioFromUrl])

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-4 chat-scroll">
      {messages.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center h-full text-center py-8">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-purple-600/20 flex items-center justify-center mb-4">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <p className="text-foreground/60 text-lg mb-1">Start a conversation with your AI tutor!</p>
          <p className="text-foreground/40 text-sm mb-6">Ask any question about your topic</p>

          {/* Initial Suggested Questions */}
          {suggestedQuestions.length > 0 && onQuestionClick && (
            <div className="w-full max-w-md">
              <div className="flex items-center justify-center gap-2 mb-4">
                <MessageCircleQuestion className="w-4 h-4 text-primary" />
                <span className="text-sm text-foreground/60">Try asking</span>
              </div>
              <div className="flex flex-col gap-2">
                {suggestedQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => onQuestionClick(question.text)}
                    className="group flex items-center gap-3 px-4 py-3 rounded-xl bg-secondary/30 hover:bg-primary/10 border border-border hover:border-primary/40 transition-all duration-200 text-left"
                  >
                    <span className="text-xl">{question.icon}</span>
                    <span className="text-sm text-foreground/80 group-hover:text-foreground">{question.text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {messages.map((message, index) => (
        <div
          key={message.id}
          className={`flex items-end gap-3 message-bubble ${
            message.role === "user" ? "justify-end" : "justify-start"
          }`}
          style={{ animationDelay: `${index * 0.05}s` }}
        >
          {/* AI Avatar */}
          {message.role === "assistant" && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg">
              <Bot className="w-4 h-4 text-white" />
            </div>
          )}

          <div
            className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-lg ${
              message.role === "user"
                ? "user-message text-white rounded-br-md"
                : "ai-message text-foreground rounded-bl-md"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-1 text-[15px] leading-relaxed">
                {formatContent(message.content, message.role === "assistant")}
              </div>
              {message.role === "assistant" && (
                <button
                  onClick={() => handlePlayAudio(message.id, message.content)}
                  className={`flex-shrink-0 p-2 rounded-full transition-all duration-200 ${
                    playingMessageId === message.id
                      ? "bg-primary/20 text-primary"
                      : "hover:bg-foreground/10 text-foreground/60 hover:text-foreground"
                  }`}
                  title={playingMessageId === message.id ? "Stop" : "Listen"}
                  disabled={loadingAudio === message.id}
                >
                  {loadingAudio === message.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : playingMessageId === message.id ? (
                    <div className="flex items-center gap-0.5 h-4">
                      <div className="w-1 h-full bg-primary rounded-full sound-wave-bar" />
                      <div className="w-1 h-full bg-primary rounded-full sound-wave-bar" />
                      <div className="w-1 h-full bg-primary rounded-full sound-wave-bar" />
                    </div>
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
          </div>

          {/* User Avatar */}
          {message.role === "user" && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg">
              <User className="w-4 h-4 text-white" />
            </div>
          )}
        </div>
      ))}

      {/* Typing Indicator */}
      {loading && (
        <div className="flex items-end gap-3 justify-start message-bubble">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div className="ai-message rounded-2xl rounded-bl-md px-5 py-4 shadow-lg">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 bg-primary rounded-full typing-dot" />
              <div className="w-2.5 h-2.5 bg-primary rounded-full typing-dot" />
              <div className="w-2.5 h-2.5 bg-primary rounded-full typing-dot" />
            </div>
          </div>
        </div>
      )}

      {/* Suggested Questions */}
      {showSuggestions && (
        <div className="mt-4 animate-slide-up">
          <div className="flex items-center gap-2 mb-3 ml-11">
            <MessageCircleQuestion className="w-4 h-4 text-primary" />
            <span className="text-sm text-foreground/60">Suggested questions</span>
          </div>
          <div className="flex flex-wrap gap-2 ml-11">
            {suggestedQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => onQuestionClick?.(question.text)}
                className="group flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 hover:bg-primary/20 border border-border hover:border-primary/40 transition-all duration-200 text-sm text-foreground/80 hover:text-foreground"
              >
                <span className="text-base">{question.icon}</span>
                <span>{question.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}
