"use client"

import { useState } from "react"
import type { SceneInteractive } from "@/lib/visual-types"
import { SlidersHorizontal } from "lucide-react"

interface InteractiveControlsProps {
  interactives: SceneInteractive[]
  onValueChange: (elementId: string, value: number) => void
  onExpandClick: (elementId: string) => void
}

export function InteractiveControls({
  interactives,
  onValueChange,
  onExpandClick,
}: InteractiveControlsProps) {
  const [values, setValues] = useState<Record<string, number>>({})

  if (!interactives || interactives.length === 0) return null

  const sliders = interactives.filter((i) => i.action === "slider")
  const toggles = interactives.filter((i) => i.action === "toggle")

  if (sliders.length === 0 && toggles.length === 0) return null

  return (
    <div className="px-3 py-2 bg-black/30 backdrop-blur-sm rounded-lg border border-white/10 space-y-2">
      <div className="flex items-center gap-1.5 text-white/40">
        <SlidersHorizontal className="w-3 h-3" />
        <span className="text-[10px] font-medium uppercase tracking-wider">Interactive</span>
      </div>

      {sliders.map((item) => {
        const val = values[item.elementId] ?? (item.config.min || 0 + (item.config.max || 100)) / 2

        return (
          <div key={item.elementId} className="flex items-center gap-2">
            <span className="text-xs text-white/60 min-w-[80px] truncate">{item.label}</span>
            <input
              type="range"
              min={item.config.min || 0}
              max={item.config.max || 100}
              value={val}
              onChange={(e) => {
                const v = parseFloat(e.target.value)
                setValues((prev) => ({ ...prev, [item.elementId]: v }))
                onValueChange(item.elementId, v)
              }}
              className="flex-1 h-1 accent-purple-500"
            />
            <span className="text-[10px] text-white/40 min-w-[24px] text-right">
              {Math.round(val)}
            </span>
          </div>
        )
      })}

      {toggles.map((item) => (
        <button
          key={item.elementId}
          onClick={() => onExpandClick(item.elementId)}
          className="text-xs text-purple-400 hover:text-purple-300 underline"
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
