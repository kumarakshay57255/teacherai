"use client"

import { Zap, Flame, Clock } from "lucide-react"

interface DailyGoalProps {
  todayXp: number
  dailyGoal: number
  streak: number
  weeklyXp: number[]
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export function DailyGoal({ todayXp, dailyGoal, streak, weeklyXp }: DailyGoalProps) {
  const maxWeekly = Math.max(...weeklyXp, dailyGoal)
  const hoursLeft = Math.max(0, Math.ceil((24 - new Date().getHours())))

  return (
    <div className="glass-card rounded-2xl p-5">
      <h3 className="text-xs font-bold text-foreground/50 uppercase tracking-wider mb-4">Daily Goal</h3>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="text-center">
          <Zap className="w-5 h-5 text-amber-400 mx-auto mb-1" />
          <p className="text-lg font-bold text-foreground">{todayXp}</p>
          <p className="text-[10px] text-foreground/40">Day&apos;s Score</p>
        </div>
        <div className="text-center">
          <Flame className="w-5 h-5 text-orange-500 mx-auto mb-1" />
          <p className="text-lg font-bold text-foreground">{streak}</p>
          <p className="text-[10px] text-foreground/40">Day Streak</p>
        </div>
        <div className="text-center">
          <Clock className="w-5 h-5 text-blue-400 mx-auto mb-1" />
          <p className="text-lg font-bold text-foreground">{hoursLeft}</p>
          <p className="text-[10px] text-foreground/40">Hours Left</p>
        </div>
      </div>

      {/* Weekly bar chart */}
      <div className="flex items-end gap-1.5 h-20 mb-2">
        {weeklyXp.map((xp, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full flex-1 flex items-end">
              <div
                className="w-full rounded-t-sm transition-all duration-300"
                style={{
                  height: `${maxWeekly > 0 ? (xp / maxWeekly) * 100 : 0}%`,
                  minHeight: xp > 0 ? 4 : 0,
                  background: xp >= dailyGoal
                    ? "linear-gradient(180deg, #22c55e, #16a34a)"
                    : "linear-gradient(180deg, #7c3aed, #6d28d9)",
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-1.5">
        {DAYS.map((day) => (
          <div key={day} className="flex-1 text-center text-[10px] text-foreground/30">
            {day}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-3">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-[10px] text-foreground/40">Achieved Goal</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-[10px] text-foreground/40">Daily Goal</span>
        </div>
      </div>
    </div>
  )
}
