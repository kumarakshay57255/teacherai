"use client"

import { Subject } from "@/lib/api"

const subjectIcons: Record<string, string> = {
  mathematics: "📐", maths: "📐", math: "📐",
  science: "🔬", english: "📚", hindi: "📖",
  history: "🏛️", geography: "🌍", physics: "⚛️",
  chemistry: "🧪", biology: "🧬", computer: "💻",
  "social science": "👥", economics: "📊",
}

function getIcon(name: string): string {
  const lower = name.toLowerCase()
  for (const [key, icon] of Object.entries(subjectIcons)) {
    if (lower.includes(key) || key.includes(lower)) return icon
  }
  return "📘"
}

interface SubjectTabsProps {
  subjects: Subject[]
  activeSubjectId: string
  onSelect: (subject: Subject) => void
}

export function SubjectTabs({ subjects, activeSubjectId, onSelect }: SubjectTabsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 px-1 roadmap-scroll">
      {subjects.map((subject) => {
        const isActive = subject.id === activeSubjectId
        return (
          <button
            key={subject.id}
            onClick={() => onSelect(subject)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 shrink-0 ${
              isActive
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                : "glass-card hover:border-primary/50 text-foreground/70 hover:text-foreground"
            }`}
          >
            <span>{getIcon(subject.name)}</span>
            <span>{subject.name}</span>
          </button>
        )
      })}
    </div>
  )
}
