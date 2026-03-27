"use client"

import { useState, useEffect } from "react"
import { notesApi } from "@/lib/api"
import { Loader2, X, FileText } from "lucide-react"

interface NotesPanelProps {
  topicId: string
  topicName: string
  onClose: () => void
  onViewed: () => void
}

export function NotesPanel({ topicId, topicName, onClose, onViewed }: NotesPanelProps) {
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchNotes = async () => {
      setLoading(true)
      const res = await notesApi.getNotes(topicId)
      if (res.data) {
        setContent(res.data.content)
        onViewed()
      } else {
        setError(res.error || "Notes not available yet for this topic")
      }
      setLoading(false)
    }
    fetchNotes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="glass-card rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <FileText className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground text-sm">Quick Notes</h2>
              <p className="text-xs text-foreground/40">{topicName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-accent transition-colors"
          >
            <X className="w-4 h-4 text-foreground/60" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 chat-scroll">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-primary animate-spin mb-3" />
              <p className="text-sm text-foreground/50">Loading notes...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <FileText className="w-10 h-10 text-foreground/20 mx-auto mb-3" />
              <p className="text-sm text-foreground/50">{error}</p>
              <p className="text-xs text-foreground/30 mt-1">Notes will be available after admin uploads textbook content</p>
            </div>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none">
              {content.split("\n").map((line, i) => {
                if (line.startsWith("# ")) return <h1 key={i} className="text-lg font-bold text-foreground mt-4 mb-2">{line.slice(2)}</h1>
                if (line.startsWith("## ")) return <h2 key={i} className="text-base font-semibold text-foreground mt-3 mb-1.5">{line.slice(3)}</h2>
                if (line.startsWith("### ")) return <h3 key={i} className="text-sm font-semibold text-foreground/80 mt-2 mb-1">{line.slice(4)}</h3>
                if (line.startsWith("- ") || line.startsWith("• ")) return <li key={i} className="text-sm text-foreground/70 ml-4 mb-1">{line.slice(2)}</li>
                if (line.trim() === "") return <br key={i} />
                return <p key={i} className="text-sm text-foreground/70 mb-1.5 leading-relaxed">{line}</p>
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
