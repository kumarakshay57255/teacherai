"use client"

import { useState } from "react"
import Image from "next/image"
import { TEACHERS, TEACHING_STYLES, Teacher, TeachingStyle } from "@/lib/teachers"
import { CheckCircle2, ChevronRight } from "lucide-react"

interface TeacherSelectorProps {
  onSelect: (teacher: Teacher, style: TeachingStyle) => void
}

export function TeacherSelector({ onSelect }: TeacherSelectorProps) {
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null)
  const [selectedStyle, setSelectedStyle] = useState<TeachingStyle | null>(null)

  const canProceed = selectedTeacher !== null && selectedStyle !== null

  return (
    <div className="flex items-start justify-center h-full bg-gradient-to-br from-background via-secondary/30 to-background overflow-y-auto">
      <div className="w-full max-w-4xl p-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold gradient-text mb-2">Who do you want to learn with?</h2>
          <p className="text-foreground/50 text-sm">Each teacher has a unique personality — pick who fits your vibe</p>
        </div>

        {/* Teacher Horizontal Strip */}
        <div className="flex gap-3 overflow-x-auto pb-4 mb-6 scrollbar-hide">
          {TEACHERS.map((teacher) => {
            const isSelected = selectedTeacher?.id === teacher.id
            return (
              <button
                key={teacher.id}
                onClick={() => setSelectedTeacher(teacher)}
                className={`flex-shrink-0 flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all duration-200 w-[120px] ${
                  isSelected
                    ? "border-primary bg-primary/10 shadow-lg shadow-primary/20 scale-105"
                    : "border-border/50 bg-card/50 hover:border-primary/40 hover:bg-card"
                }`}
              >
                {/* Avatar */}
                <div
                  className="relative w-16 h-16 rounded-full overflow-hidden border-3 transition-all"
                  style={{
                    borderColor: isSelected ? teacher.avatarColors.accent : "transparent",
                    background: `linear-gradient(135deg, ${teacher.avatarColors.bg}30, ${teacher.avatarColors.bg}10)`,
                  }}
                >
                  <Image
                    src={teacher.avatarUrl}
                    alt={teacher.name}
                    width={64}
                    height={64}
                    className="w-full h-full object-cover"
                    unoptimized
                  />
                  {isSelected && (
                    <div className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                </div>

                {/* Emoji + Name */}
                <div className="text-center">
                  <span className="text-lg">{teacher.emoji}</span>
                  <p className="text-xs font-semibold text-foreground leading-tight mt-0.5">
                    {teacher.name.split(" ").slice(-1)[0]}
                  </p>
                  <p className="text-[10px] text-foreground/40 mt-0.5">{teacher.personality}</p>
                </div>
              </button>
            )
          })}
        </div>

        {/* Selected Teacher Preview */}
        {selectedTeacher ? (
          <div
            className="rounded-2xl border border-border/50 overflow-hidden mb-6 transition-all duration-300"
            style={{
              background: `linear-gradient(135deg, ${selectedTeacher.avatarColors.bg}08, ${selectedTeacher.avatarColors.bg}15, transparent)`,
            }}
          >
            <div className="flex items-center gap-6 p-6">
              {/* Large Avatar */}
              <div
                className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 border-2"
                style={{
                  borderColor: selectedTeacher.avatarColors.accent + "60",
                  background: `linear-gradient(135deg, ${selectedTeacher.avatarColors.bg}25, ${selectedTeacher.avatarColors.bg}10)`,
                }}
              >
                <Image
                  src={selectedTeacher.avatarUrl}
                  alt={selectedTeacher.name}
                  width={96}
                  height={96}
                  className="w-full h-full object-cover"
                  unoptimized
                />
              </div>

              {/* Teacher Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">{selectedTeacher.emoji}</span>
                  <h3 className="text-xl font-bold text-foreground">{selectedTeacher.name}</h3>
                </div>
                <p
                  className="text-sm font-semibold uppercase tracking-wider mb-2"
                  style={{ color: selectedTeacher.avatarColors.accent }}
                >
                  {selectedTeacher.personality}
                </p>
                <p className="text-sm text-foreground/60 italic mb-3">
                  &ldquo;{selectedTeacher.tagline}&rdquo;
                </p>

                {/* Traits */}
                <div className="flex flex-wrap gap-1.5">
                  {selectedTeacher.traits.map((trait) => (
                    <span
                      key={trait}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-full"
                      style={{
                        background: selectedTeacher.avatarColors.bg + "15",
                        color: selectedTeacher.avatarColors.accent,
                        border: `1px solid ${selectedTeacher.avatarColors.bg}30`,
                      }}
                    >
                      {trait}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/30 p-8 mb-6 text-center">
            <p className="text-foreground/30 text-sm">Select a teacher above to see their personality</p>
          </div>
        )}

        {/* Teaching Style */}
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-foreground/70 mb-3 text-center uppercase tracking-wider">
            How should they teach?
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {TEACHING_STYLES.map((style) => {
              const isSelected = selectedStyle === style.id
              return (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 text-center ${
                    isSelected
                      ? "border-primary bg-primary/10 shadow-md shadow-primary/20"
                      : "border-border/50 bg-card/50 hover:border-primary/40 hover:bg-card"
                  }`}
                >
                  <span className="text-2xl">{style.icon}</span>
                  <span className={`font-semibold text-sm ${isSelected ? "text-primary" : "text-foreground"}`}>
                    {style.label}
                  </span>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-primary" />}
                  <p className="text-[11px] text-foreground/50 leading-snug">{style.description}</p>
                </button>
              )
            })}
          </div>
        </div>

        {/* CTA Button */}
        <div className="text-center">
          <button
            onClick={() => {
              if (selectedTeacher && selectedStyle) {
                onSelect(selectedTeacher, selectedStyle)
              }
            }}
            disabled={!canProceed}
            className={`inline-flex items-center gap-2 px-10 py-3.5 rounded-xl font-semibold text-base transition-all duration-200 ${
              canProceed
                ? "bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105"
                : "bg-secondary text-foreground/30 cursor-not-allowed"
            }`}
          >
            Start Learning
            <ChevronRight className="w-5 h-5" />
          </button>
          {!canProceed && (
            <p className="text-xs text-foreground/30 mt-3">
              {!selectedTeacher ? "Pick a teacher to continue" : "Now choose a teaching style"}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
