"use client"

import { useState, useEffect } from "react"
import { Zap } from "lucide-react"

interface XpToastProps {
  xp: number
  activity: string
  show: boolean
  onDone: () => void
}

export function XpToast({ xp, activity, show, onDone }: XpToastProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (show) {
      setVisible(true)
      const timer = setTimeout(() => {
        setVisible(false)
        setTimeout(onDone, 300) // wait for fade out
      }, 2500)
      return () => clearTimeout(timer)
    }
  }, [show, onDone])

  if (!show && !visible) return null

  return (
    <div
      className={`fixed top-6 right-6 z-50 transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
      }`}
    >
      <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 backdrop-blur-md shadow-lg">
        <div className="w-8 h-8 rounded-full bg-amber-500/30 flex items-center justify-center score-pop">
          <Zap className="w-4 h-4 text-amber-400" />
        </div>
        <div>
          <p className="text-sm font-bold text-amber-400">+{xp} XP</p>
          <p className="text-[10px] text-foreground/50">{activity}</p>
        </div>
      </div>
    </div>
  )
}
