"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import type { VisualScene, AvatarState } from "@/lib/visual-types"
import type { Teacher, TeachingStyle } from "@/lib/teachers"
import { TeacherAvatar } from "../teacher3d/TeacherAvatar"
import { D3SceneRenderer } from "./D3SceneRenderer"
import { PlaybackControls } from "./PlaybackControls"
import { InteractiveControls } from "./InteractiveControls"
import { StepNarration } from "./StepNarration"
import { Sparkles, ZoomIn, Network } from "lucide-react"

interface VisualCanvasProps {
  scene: VisualScene | null
  isLoading?: boolean
  onAvatarStateChange?: (state: AvatarState) => void
  onNarration?: (text: string) => void
  teacher?: Teacher | null
  teachingStyle?: TeachingStyle | null
  language?: string
  avatarVideoUrl?: string | null
}

export function VisualCanvas({ scene, isLoading, onAvatarStateChange, onNarration, teacher, teachingStyle, language, avatarVideoUrl }: VisualCanvasProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(new Set())
  const [narrationText, setNarrationText] = useState<string>("")
  const [avatarState, setAvatarState] = useState<AvatarState>("idle")
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const totalSteps = scene?.steps?.length || 0

  // Reset when scene changes
  useEffect(() => {
    setCurrentStep(-1)
    setIsPlaying(false)
    setHighlightedIds(new Set())

    if (scene && scene.steps?.length > 0) {
      const timeout = setTimeout(() => {
        setCurrentStep(0)
        setIsPlaying(true)
      }, 800) // Slightly longer delay to let D3 render first
      return () => clearTimeout(timeout)
    }
  }, [scene])

  // Apply current step highlights
  useEffect(() => {
    if (!scene || currentStep < 0 || currentStep >= totalSteps) {
      setHighlightedIds(new Set())
      return
    }

    const step = scene.steps[currentStep]
    setHighlightedIds(new Set(step.highlight))

    if (step.narration) {
      setNarrationText(step.narration)
      setAvatarState("talking")
      onNarration?.(step.narration)
      onAvatarStateChange?.("talking")
    }
  }, [currentStep, scene, totalSteps, onNarration, onAvatarStateChange])

  // Auto-advance steps
  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }

    if (!isPlaying || !scene || currentStep >= totalSteps - 1) {
      if (currentStep >= totalSteps - 1) {
        setIsPlaying(false)
        setAvatarState("idle")
        onAvatarStateChange?.("idle")
      }
      return
    }

    const currentDuration = scene.steps[currentStep]?.duration || 3
    const interval = (currentDuration * 1000) / speed

    timerRef.current = setTimeout(() => {
      setCurrentStep((prev) => prev + 1)
    }, interval)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [isPlaying, currentStep, scene, totalSteps, speed, onAvatarStateChange])

  const handlePlay = useCallback(() => {
    if (currentStep < 0) setCurrentStep(0)
    setIsPlaying(true)
    setAvatarState("talking")
    onAvatarStateChange?.("talking")
  }, [currentStep, onAvatarStateChange])

  const handlePause = useCallback(() => {
    setIsPlaying(false)
    setAvatarState("idle")
    onAvatarStateChange?.("idle")
  }, [onAvatarStateChange])

  const handleStepForward = useCallback(() => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep((prev) => prev + 1)
      setIsPlaying(false)
    }
  }, [currentStep, totalSteps])

  const handleStepBack = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1)
      setIsPlaying(false)
    }
  }, [currentStep])

  const handleRestart = useCallback(() => {
    setCurrentStep(0)
    setIsPlaying(true)
    setAvatarState("talking")
    onAvatarStateChange?.("talking")
  }, [onAvatarStateChange])

  const handleInteractiveValue = useCallback((_elementId: string, _value: number) => {
    // Interactive controls handled via D3 scene
  }, [])

  const handleExpandClick = useCallback((elementId: string) => {
    setHighlightedIds((prev) => {
      const next = new Set(prev)
      next.has(elementId) ? next.delete(elementId) : next.add(elementId)
      return next
    })
  }, [])

  // Avatar overlay
  const avatarOverlay = teacher ? (
    <div className="absolute bottom-3 left-3 w-[160px] h-[200px] z-10">
      <TeacherAvatar
        teacher={teacher}
        teachingStyle={teachingStyle || null}
        avatarState={isLoading ? "thinking" : avatarState}
        narrationText={narrationText}
        language={language}
        videoUrl={avatarVideoUrl}
      />
    </div>
  ) : null

  // Loading state
  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-950/20 to-gray-900 rounded-xl border border-white/5 relative">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-white/50 text-sm">Generating visual...</p>
        </div>
        {avatarOverlay}
      </div>
    )
  }

  // Empty state
  if (!scene) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-950/20 to-gray-900 rounded-xl border border-white/5 relative">
        <div className="text-center">
          <Sparkles className="w-10 h-10 text-purple-500/40 mx-auto mb-3" />
          <p className="text-white/40 text-sm">Ask a question to see a visual explanation</p>
          <p className="text-white/20 text-xs mt-1">Interactive diagram with zoom, drag & animations</p>
        </div>
        {avatarOverlay}
      </div>
    )
  }

  const currentNarration = currentStep >= 0 && currentStep < totalSteps
    ? scene.steps[currentStep].narration
    : ""

  const rendererLabel = "Interactive"
  const RendererIcon = Network

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-900 via-purple-950/20 to-gray-900 rounded-xl border border-white/5 overflow-hidden">
      {/* Canvas */}
      <div className="flex-1 relative overflow-hidden">
        {/* Teacher Avatar overlay */}
        {avatarOverlay}

        {/* Step narration overlay */}
        {currentNarration && (
          <StepNarration
            narration={currentNarration}
            stepNumber={currentStep + 1}
            totalSteps={totalSteps}
          />
        )}

        {/* Renderer badge + zoom hint */}
        <div className="absolute top-2 right-2 z-10 flex items-center gap-2">
          <div className="flex items-center gap-1 bg-black/40 rounded-lg px-2 py-1">
            <RendererIcon className="w-3 h-3 text-purple-400/60" />
            <span className="text-[9px] text-purple-400/60 font-medium">{rendererLabel}</span>
          </div>
          <div className="flex items-center gap-1 bg-black/40 rounded-lg px-2 py-1">
            <ZoomIn className="w-3 h-3 text-white/40" />
            <span className="text-[9px] text-white/40">Scroll to zoom · Drag to pan</span>
          </div>
        </div>

        {/* D3 + GSAP interactive renderer */}
        <D3SceneRenderer
          scene={scene}
          currentStep={currentStep}
          highlightedIds={highlightedIds}
          onElementClick={handleExpandClick}
        />
      </div>

      {/* Bottom controls */}
      <div className="space-y-2 p-3">
        <InteractiveControls
          interactives={scene.interactive || []}
          onValueChange={handleInteractiveValue}
          onExpandClick={handleExpandClick}
        />

        <PlaybackControls
          isPlaying={isPlaying}
          currentStep={currentStep}
          totalSteps={totalSteps}
          speed={speed}
          onPlay={handlePlay}
          onPause={handlePause}
          onStepForward={handleStepForward}
          onStepBack={handleStepBack}
          onRestart={handleRestart}
          onSpeedChange={setSpeed}
        />
      </div>
    </div>
  )
}
