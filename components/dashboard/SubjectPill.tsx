"use client"

import Link from "next/link"
import { Subject } from "@/lib/api"
import { ArrowRight } from "lucide-react"

// Map subject names to icons and colors
const subjectStyles: Record<string, { icon: string; color: string; gradient: string }> = {
  mathematics: { icon: "📐", color: "#8b5cf6", gradient: "from-violet-500/20 to-purple-600/20" },
  maths: { icon: "📐", color: "#8b5cf6", gradient: "from-violet-500/20 to-purple-600/20" },
  math: { icon: "📐", color: "#8b5cf6", gradient: "from-violet-500/20 to-purple-600/20" },
  science: { icon: "🔬", color: "#10b981", gradient: "from-emerald-500/20 to-green-600/20" },
  english: { icon: "📚", color: "#f59e0b", gradient: "from-amber-500/20 to-orange-600/20" },
  hindi: { icon: "📖", color: "#ef4444", gradient: "from-red-500/20 to-rose-600/20" },
  history: { icon: "🏛️", color: "#ef4444", gradient: "from-red-500/20 to-orange-600/20" },
  geography: { icon: "🌍", color: "#3b82f6", gradient: "from-blue-500/20 to-cyan-600/20" },
  physics: { icon: "⚛️", color: "#ec4899", gradient: "from-pink-500/20 to-rose-600/20" },
  chemistry: { icon: "🧪", color: "#06b6d4", gradient: "from-cyan-500/20 to-teal-600/20" },
  biology: { icon: "🧬", color: "#22c55e", gradient: "from-green-500/20 to-emerald-600/20" },
  computer: { icon: "💻", color: "#6366f1", gradient: "from-indigo-500/20 to-violet-600/20" },
  "computer science": { icon: "💻", color: "#6366f1", gradient: "from-indigo-500/20 to-violet-600/20" },
  social: { icon: "👥", color: "#f97316", gradient: "from-orange-500/20 to-amber-600/20" },
  "social science": { icon: "👥", color: "#f97316", gradient: "from-orange-500/20 to-amber-600/20" },
  "social studies": { icon: "👥", color: "#f97316", gradient: "from-orange-500/20 to-amber-600/20" },
  economics: { icon: "📊", color: "#14b8a6", gradient: "from-teal-500/20 to-cyan-600/20" },
  political: { icon: "⚖️", color: "#a855f7", gradient: "from-purple-500/20 to-violet-600/20" },
  civics: { icon: "🏛️", color: "#a855f7", gradient: "from-purple-500/20 to-fuchsia-600/20" },
  art: { icon: "🎨", color: "#f43f5e", gradient: "from-rose-500/20 to-pink-600/20" },
  music: { icon: "🎵", color: "#d946ef", gradient: "from-fuchsia-500/20 to-purple-600/20" },
  default: { icon: "📘", color: "#7c3aed", gradient: "from-primary/20 to-purple-600/20" },
}

function getSubjectStyle(name: string): { icon: string; color: string; gradient: string } {
  const lowerName = name.toLowerCase()

  // Check for exact match first
  if (subjectStyles[lowerName]) {
    return subjectStyles[lowerName]
  }

  // Check for partial match
  for (const key of Object.keys(subjectStyles)) {
    if (lowerName.includes(key) || key.includes(lowerName)) {
      return subjectStyles[key]
    }
  }

  return subjectStyles.default
}

interface SubjectPillProps {
  subject: Subject
  index?: number
}

export function SubjectPill({ subject, index = 0 }: SubjectPillProps) {
  const style = getSubjectStyle(subject.name)

  return (
    <Link
      href={`/tutor?subjectId=${subject.id}&subjectName=${encodeURIComponent(subject.name)}`}
      className="subject-card group block rounded-2xl p-1 animate-slide-up"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div
        className={`relative rounded-xl p-5 bg-gradient-to-br ${style.gradient} border border-transparent group-hover:border-primary/30 transition-all duration-300`}
      >
        {/* Icon container */}
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
          style={{ backgroundColor: style.color + "25" }}
        >
          {style.icon}
        </div>

        {/* Subject name */}
        <h3 className="font-semibold text-foreground mb-1 text-lg">{subject.name}</h3>

        {/* Subtitle */}
        <p className="text-sm text-foreground/50 mb-3">Start learning</p>

        {/* Arrow indicator */}
        <div className="flex items-center gap-2 text-sm font-medium" style={{ color: style.color }}>
          <span>Learn now</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
        </div>

        {/* Decorative gradient blur */}
        <div
          className="absolute -bottom-2 -right-2 w-20 h-20 rounded-full blur-2xl opacity-0 group-hover:opacity-50 transition-opacity duration-300"
          style={{ backgroundColor: style.color }}
        />
      </div>
    </Link>
  )
}
