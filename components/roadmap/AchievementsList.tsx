"use client"

import { Achievement } from "@/lib/api"
import { Lock } from "lucide-react"

interface AchievementsListProps {
  achievements: Achievement[]
}

export function AchievementsList({ achievements }: AchievementsListProps) {
  return (
    <div className="glass-card rounded-2xl p-5">
      <h3 className="text-xs font-bold text-foreground/50 uppercase tracking-wider mb-4">Achievements</h3>
      <div className="space-y-3">
        {achievements.map((badge) => (
          <div key={badge.id} className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 ${
                badge.unlocked
                  ? "bg-gradient-to-br from-amber-500/20 to-orange-500/20"
                  : "bg-secondary"
              }`}
            >
              {badge.unlocked ? badge.icon : <Lock className="w-4 h-4 text-foreground/30" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-medium truncate ${badge.unlocked ? "text-foreground" : "text-foreground/40"}`}>
                {badge.name}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-pink-500 transition-all"
                    style={{ width: `${(badge.current / badge.target) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] text-foreground/40 shrink-0">
                  {badge.current} / {badge.target}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
