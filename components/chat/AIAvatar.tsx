"use client"

import { BookOpen, Brain, Lightbulb, Sparkles, GraduationCap } from "lucide-react"

interface AIAvatarProps {
  isActive: boolean
  subject?: string
}

export function AIAvatar({ isActive, subject }: AIAvatarProps) {
  return (
    <div className="relative h-full flex flex-col items-center justify-center bg-gradient-to-br from-background via-secondary/50 to-background overflow-hidden">
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 left-10 w-2 h-2 bg-primary/30 rounded-full sparkle" style={{ animationDelay: '0s' }} />
        <div className="absolute top-20 right-20 w-3 h-3 bg-purple-500/30 rounded-full sparkle" style={{ animationDelay: '0.5s' }} />
        <div className="absolute bottom-32 left-20 w-2 h-2 bg-pink-500/30 rounded-full sparkle" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-20 right-32 w-3 h-3 bg-primary/30 rounded-full sparkle" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-1/3 left-1/4 w-2 h-2 bg-cyan-500/30 rounded-full sparkle" style={{ animationDelay: '0.7s' }} />
        <div className="absolute top-1/2 right-1/4 w-2 h-2 bg-yellow-500/30 rounded-full sparkle" style={{ animationDelay: '1.2s' }} />
      </div>

      {/* Subject badge */}
      {subject && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2">
          <div className="glass-card px-6 py-2 rounded-full flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-foreground/80">{subject}</span>
          </div>
        </div>
      )}

      {/* Main avatar container */}
      <div className="relative">
        {/* Orbiting icons */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="orbit-1">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-purple-600/20 flex items-center justify-center backdrop-blur-sm border border-primary/20">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
          </div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="orbit-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500/20 to-orange-500/20 flex items-center justify-center backdrop-blur-sm border border-pink-500/20">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
            </div>
          </div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="orbit-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center backdrop-blur-sm border border-cyan-500/20">
              <Brain className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
        </div>

        {/* Main avatar circle */}
        <div
          className={`relative w-56 h-56 rounded-full flex items-center justify-center ${
            isActive ? "avatar-thinking" : "avatar-glow"
          }`}
        >
          {/* Gradient background with glow */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary via-purple-600 to-pink-600 opacity-90" />

          {/* Inner circle with avatar */}
          <div className="relative w-48 h-48 rounded-full bg-gradient-to-br from-card to-secondary flex items-center justify-center border-4 border-primary/30">
            {/* Animated face */}
            <div className="relative">
              {/* Eyes */}
              <div className="flex gap-8 mb-4">
                <div className={`w-6 h-6 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center ${isActive ? 'animate-pulse' : ''}`}>
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
                <div className={`w-6 h-6 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center ${isActive ? 'animate-pulse' : ''}`}>
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
              </div>
              {/* Smile */}
              <div className="w-12 h-6 mx-auto border-b-4 border-primary rounded-b-full" />
            </div>

            {/* Sparkle effect when active */}
            {isActive && (
              <div className="absolute -top-2 -right-2">
                <Sparkles className="w-6 h-6 text-yellow-400 animate-pulse" />
              </div>
            )}
          </div>
        </div>

        {/* Status indicator */}
        <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-medium transition-all duration-300 ${
          isActive
            ? "bg-gradient-to-r from-primary to-purple-600 text-white"
            : "bg-card border border-border text-foreground/60"
        }`}>
          {isActive ? "Thinking..." : "Ready to help!"}
        </div>
      </div>

      {/* Subject and tutor info */}
      <div className="mt-12 text-center">
        <h2 className="text-2xl font-bold gradient-text mb-1">
          {subject ? `${subject} Tutor` : "AI Tutor"}
        </h2>
        <p className="text-foreground/50 text-sm">Your personal learning assistant</p>
      </div>

      {/* Quick tips */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-xs">
        <div className="glass-card p-4 rounded-xl text-center">
          <p className="text-xs text-foreground/50 mb-2">Quick tip:</p>
          <p className="text-sm text-foreground/70">
            {isActive
              ? "I'm processing your question..."
              : "Ask me anything about your topic!"}
          </p>
        </div>
      </div>
    </div>
  )
}
