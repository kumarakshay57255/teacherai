"use client"

import { LucideIcon } from "lucide-react"

interface ActivityCardProps {
  icon: LucideIcon
  title: string
  subtitle: string
  status: "done" | "in-progress" | "new" | "locked"
  xp: number
  color: string
  onClick: () => void
  disabled?: boolean
}

const statusLabels: Record<string, { text: string; className: string }> = {
  done: { text: "Done", className: "bg-green-500/15 text-green-400" },
  "in-progress": { text: "Continue", className: "bg-primary/15 text-primary" },
  new: { text: "Start", className: "bg-blue-500/15 text-blue-400" },
  locked: { text: "Locked", className: "bg-secondary text-foreground/30" },
}

export function ActivityCard({ icon: Icon, title, subtitle, status, xp, color, onClick, disabled }: ActivityCardProps) {
  const statusInfo = statusLabels[status]

  return (
    <button
      onClick={onClick}
      disabled={disabled || status === "locked"}
      className={`glass-card rounded-2xl p-5 text-left transition-all duration-300 group w-full ${
        status === "locked"
          ? "opacity-50 cursor-not-allowed"
          : "hover:translate-y-[-4px] hover:shadow-xl cursor-pointer"
      }`}
    >
      {/* Icon */}
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110"
        style={{ backgroundColor: color + "20" }}
      >
        <Icon className="w-6 h-6" style={{ color }} />
      </div>

      {/* Title */}
      <h3 className="font-semibold text-foreground text-sm mb-0.5">{title}</h3>
      <p className="text-xs text-foreground/40 mb-3">{subtitle}</p>

      {/* Bottom row */}
      <div className="flex items-center justify-between">
        <span className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${statusInfo.className}`}>
          {statusInfo.text}
        </span>
        <span className="text-[10px] text-foreground/30">+{xp} XP</span>
      </div>
    </button>
  )
}
