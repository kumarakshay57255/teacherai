"use client"

import { Play, Pause, SkipBack, SkipForward, RotateCcw } from "lucide-react"

interface PlaybackControlsProps {
  isPlaying: boolean
  currentStep: number
  totalSteps: number
  speed: number
  onPlay: () => void
  onPause: () => void
  onStepForward: () => void
  onStepBack: () => void
  onRestart: () => void
  onSpeedChange: (speed: number) => void
}

export function PlaybackControls({
  isPlaying,
  currentStep,
  totalSteps,
  speed,
  onPlay,
  onPause,
  onStepForward,
  onStepBack,
  onRestart,
  onSpeedChange,
}: PlaybackControlsProps) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-black/40 backdrop-blur-sm rounded-lg border border-white/10">
      {/* Step counter */}
      <span className="text-xs text-white/50 min-w-[60px]">
        Step {Math.min(currentStep + 1, totalSteps)}/{totalSteps}
      </span>

      {/* Controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={onRestart}
          className="p-1.5 rounded hover:bg-white/10 text-white/60 hover:text-white transition-colors"
          title="Restart"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onStepBack}
          disabled={currentStep <= 0}
          className="p-1.5 rounded hover:bg-white/10 text-white/60 hover:text-white transition-colors disabled:opacity-30"
          title="Previous step"
        >
          <SkipBack className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={isPlaying ? onPause : onPlay}
          className="p-2 rounded-full bg-purple-600/80 hover:bg-purple-500 text-white transition-colors"
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" />
          )}
        </button>

        <button
          onClick={onStepForward}
          disabled={currentStep >= totalSteps - 1}
          className="p-1.5 rounded hover:bg-white/10 text-white/60 hover:text-white transition-colors disabled:opacity-30"
          title="Next step"
        >
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Speed control */}
      <div className="flex items-center gap-1.5 ml-2">
        <span className="text-[10px] text-white/40">Speed</span>
        <input
          type="range"
          min={0.5}
          max={3}
          step={0.5}
          value={speed}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          className="w-16 h-1 accent-purple-500"
        />
        <span className="text-[10px] text-white/50 min-w-[24px]">{speed}x</span>
      </div>

      {/* Step progress bar */}
      <div className="flex-1 ml-2 h-1 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
          style={{ width: `${totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0}%` }}
        />
      </div>
    </div>
  )
}
