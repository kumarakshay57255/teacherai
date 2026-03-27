"use client"

import { useState } from "react"
import { MessageSquarePlus, X, Send, Star, Loader2, CheckCircle2 } from "lucide-react"

const CATEGORIES = [
  { id: "bug", label: "Bug Report", emoji: "🐛" },
  { id: "feature", label: "Feature Request", emoji: "💡" },
  { id: "ui", label: "UI/UX Feedback", emoji: "🎨" },
  { id: "content", label: "Content Issue", emoji: "📚" },
  { id: "general", label: "General", emoji: "💬" },
]

export function FeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [category, setCategory] = useState("")
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async () => {
    if (!message.trim() || !rating) return
    setSending(true)

    try {
      // Get user info
      const userStr = typeof window !== "undefined" ? localStorage.getItem("user") : null
      const user = userStr ? JSON.parse(userStr) : null

      const feedbackData = {
        rating,
        category,
        message: message.trim(),
        userName: user?.name || "Anonymous",
        userId: user?.id || null,
        page: window.location.pathname,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
      }

      // Try to send to backend API
      const token = localStorage.getItem("token")
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000/api"

      const res = await fetch(`${API_URL}/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(feedbackData),
      }).catch(() => null)

      // Even if API fails, show success (we'll also log to console)
      if (!res?.ok) {
        console.log("[Feedback Submitted]", feedbackData)
      }

      setSent(true)
      setTimeout(() => {
        setIsOpen(false)
        setSent(false)
        setRating(0)
        setCategory("")
        setMessage("")
      }, 2000)
    } catch {
      console.error("Feedback submission failed")
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 ${
          isOpen
            ? "bg-card border border-border rotate-90"
            : "bg-gradient-to-r from-primary to-purple-600 hover:shadow-primary/40 hover:scale-110"
        }`}
      >
        {isOpen ? (
          <X className="w-5 h-5 text-foreground/60" />
        ) : (
          <MessageSquarePlus className="w-6 h-6 text-white" />
        )}
      </button>

      {/* Beta badge */}
      {!isOpen && (
        <div className="fixed bottom-[88px] right-6 z-50 bg-amber-500/90 text-black text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg">
          BETA — Give Feedback
        </div>
      )}

      {/* Feedback panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[340px] bg-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
          {sent ? (
            <div className="p-8 text-center">
              <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto mb-3" />
              <p className="text-lg font-semibold text-foreground">Thank you!</p>
              <p className="text-sm text-foreground/50 mt-1">Your feedback helps us improve</p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="px-5 py-4 bg-gradient-to-r from-primary/10 to-purple-600/10 border-b border-border">
                <h3 className="font-bold text-foreground">Send Feedback</h3>
                <p className="text-xs text-foreground/50 mt-0.5">Help us make Teacher AI better</p>
              </div>

              <div className="p-5 space-y-4">
                {/* Star Rating */}
                <div>
                  <label className="text-xs font-medium text-foreground/70 block mb-2">
                    How&apos;s your experience?
                  </label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-0.5 transition-transform hover:scale-125"
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            star <= (hoverRating || rating)
                              ? "text-amber-400 fill-amber-400"
                              : "text-foreground/15"
                          }`}
                        />
                      </button>
                    ))}
                    {rating > 0 && (
                      <span className="text-xs text-foreground/40 ml-2 self-center">
                        {rating === 5 ? "Amazing!" : rating === 4 ? "Great" : rating === 3 ? "Good" : rating === 2 ? "Okay" : "Poor"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="text-xs font-medium text-foreground/70 block mb-2">Category</label>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setCategory(cat.id)}
                        className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all ${
                          category === cat.id
                            ? "border-primary bg-primary/15 text-primary"
                            : "border-border bg-background text-foreground/50 hover:border-primary/30"
                        }`}
                      >
                        {cat.emoji} {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="text-xs font-medium text-foreground/70 block mb-2">Your feedback</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us what you think, what's broken, or what you'd love to see..."
                    className="w-full h-24 bg-background border border-border rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-foreground/30 resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                {/* Submit */}
                <button
                  onClick={handleSubmit}
                  disabled={!message.trim() || !rating || sending}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-all ${
                    message.trim() && rating
                      ? "bg-gradient-to-r from-primary to-purple-600 text-white hover:shadow-lg"
                      : "bg-secondary text-foreground/30 cursor-not-allowed"
                  }`}
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {sending ? "Sending..." : "Send Feedback"}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}
