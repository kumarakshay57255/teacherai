"use client"

interface StepNarrationProps {
  narration: string
  stepNumber: number
  totalSteps: number
}

export function StepNarration({ narration, stepNumber, totalSteps }: StepNarrationProps) {
  if (!narration) return null

  return (
    <div className="absolute top-3 left-3 right-3 pointer-events-none">
      <div className="bg-black/60 backdrop-blur-md rounded-lg px-4 py-2.5 border border-white/10">
        <div className="flex items-center gap-2 mb-1">
          <span className="px-1.5 py-0.5 bg-purple-600/60 rounded text-[10px] font-medium text-purple-200">
            Step {stepNumber}/{totalSteps}
          </span>
        </div>
        <p className="text-sm text-white/90 leading-relaxed">{narration}</p>
      </div>
    </div>
  )
}
