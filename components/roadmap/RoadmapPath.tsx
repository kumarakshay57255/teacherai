"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { Chapter, TopicWithProgress } from "@/lib/api"
import { LevelDivider } from "./LevelDivider"
import { Check, Lock, Play, Star, Zap } from "lucide-react"

interface RoadmapPathProps {
  chapters: Chapter[]
  subjectColor: string
  subjectGradient: string
}

type NodeStatus = "completed" | "available" | "in-progress" | "locked"

function getTopicStatus(topic: TopicWithProgress, prevCompleted: boolean, isFirst: boolean): NodeStatus {
  const p = topic.progress
  const pct = getCompletionPercent(p)
  if (pct >= 100) return "completed"
  if (pct > 0) return "in-progress"
  if (isFirst || prevCompleted) return "available"
  return "locked"
}

function getCompletionPercent(p: TopicWithProgress["progress"]): number {
  let total = 0
  if (p.learnDone) total += 25
  if (p.quizTotalQuestions > 0) total += (p.quizBestScore / p.quizTotalQuestions) * 25
  if (p.notesViewed) total += 25
  if (p.videoWatched) total += 25
  return Math.round(total)
}

function getStars(p: TopicWithProgress["progress"]): number {
  if (p.quizTotalQuestions === 0) return 0
  const pct = (p.quizBestScore / p.quizTotalQuestions) * 100
  if (pct >= 90) return 3
  if (pct >= 60) return 2
  if (pct > 0) return 1
  return 0
}

// S-curve positions for the winding path
function getNodePosition(index: number, total: number): { x: number; align: "left" | "center" | "right" } {
  // Create a winding S pattern
  const cycle = index % 4
  if (cycle === 0) return { x: 50, align: "center" }
  if (cycle === 1) return { x: 75, align: "right" }
  if (cycle === 2) return { x: 50, align: "center" }
  return { x: 25, align: "left" }
}

export function RoadmapPath({ chapters, subjectColor, subjectGradient }: RoadmapPathProps) {
  const pathRef = useRef<HTMLDivElement>(null)

  // Flatten all topics with their chapter info for sequential node indexing
  let globalIndex = 0
  let prevTopicCompleted = true // First topic is always unlocked

  return (
    <div ref={pathRef} className="relative py-8 pb-16">
      {chapters.map((chapter, chapterIdx) => {
        const level = chapter.order || chapterIdx + 1
        const topics = chapter.topics || []

        return (
          <div key={chapter.id} className="mb-2">
            {/* Chapter banner */}
            <LevelDivider
              level={level}
              chapterName={chapter.name}
              onJump={() => {}}
              showJump={false}
            />

            {/* Topics in S-curve */}
            <div className="relative mt-4 mb-8">
              {topics.map((topic, topicIdx) => {
                const isFirstInChapter = topicIdx === 0
                const isFirstEver = chapterIdx === 0 && topicIdx === 0
                const status = getTopicStatus(topic, prevTopicCompleted, isFirstEver || isFirstInChapter)
                const pos = getNodePosition(globalIndex, topics.length)
                const pct = getCompletionPercent(topic.progress)
                const stars = getStars(topic.progress)
                const nodeIdx = globalIndex

                // Track for next iteration
                if (status === "completed") prevTopicCompleted = true
                else prevTopicCompleted = false
                globalIndex++

                return (
                  <div key={topic.id} className="relative" style={{ marginBottom: "1rem" }}>
                    {/* Connecting path line */}
                    {topicIdx > 0 && (
                      <div className="absolute left-1/2 -top-4 w-0.5 h-4 -translate-x-1/2"
                        style={{
                          background: status === "locked"
                            ? "rgba(255,255,255,0.06)"
                            : `linear-gradient(to bottom, ${subjectColor}40, ${subjectColor}20)`,
                        }}
                      />
                    )}

                    <div
                      className="flex items-center gap-4"
                      style={{
                        justifyContent: pos.align === "left" ? "flex-start" : pos.align === "right" ? "flex-end" : "center",
                        paddingLeft: pos.align === "left" ? "2rem" : 0,
                        paddingRight: pos.align === "right" ? "2rem" : 0,
                      }}
                    >
                      <TopicNode
                        topic={topic}
                        status={status}
                        pct={pct}
                        stars={stars}
                        subjectColor={subjectColor}
                        chapterName={chapter.name}
                        level={level}
                        index={nodeIdx}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}

      {/* End of roadmap */}
      <div className="flex justify-center mt-4">
        <div className="flex items-center gap-2 px-5 py-2 rounded-full bg-card border border-border">
          <Star className="w-4 h-4 text-amber-400" />
          <span className="text-xs text-foreground/50">Journey Complete</span>
        </div>
      </div>
    </div>
  )
}

// Individual topic node - Duolingo style circle
function TopicNode({
  topic,
  status,
  pct,
  stars,
  subjectColor,
  chapterName,
  level,
  index,
}: {
  topic: TopicWithProgress
  status: NodeStatus
  pct: number
  stars: number
  subjectColor: string
  chapterName: string
  level: number
  index: number
}) {
  const isLocked = status === "locked"
  const isCompleted = status === "completed"
  const isInProgress = status === "in-progress"
  const isAvailable = status === "available"

  const nodeSize = 72
  const ringSize = nodeSize + 8

  // Colors per status
  const bgColor = isCompleted ? "#22c55e" : isInProgress ? subjectColor : isAvailable ? subjectColor : "#374151"
  const ringColor = isCompleted ? "#22c55e" : isInProgress ? subjectColor : isAvailable ? subjectColor + "60" : "#27273f"
  const opacity = isLocked ? 0.4 : 1

  const Wrapper = isLocked ? "div" : Link
  const linkProps = isLocked
    ? {}
    : {
        href: `/roadmap/${topic.id}`,
        onClick: () => {
          try {
            sessionStorage.setItem(
              "roadmap_topic_" + topic.id,
              JSON.stringify({ topicName: topic.name, chapterName, level, mcqCount: topic.mcqCount, progress: topic.progress })
            )
          } catch { /* ignore */ }
        },
      }

  return (
    <div className="flex flex-col items-center gap-2" style={{ opacity, animationDelay: `${index * 80}ms` }}>
      {/* @ts-ignore */}
      <Wrapper {...linkProps} className="group relative flex flex-col items-center">
        {/* Outer progress ring */}
        <div className="relative" style={{ width: ringSize, height: ringSize }}>
          <svg width={ringSize} height={ringSize} className="absolute inset-0 -rotate-90">
            {/* Background ring */}
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={nodeSize / 2 + 2}
              fill="none"
              stroke={isLocked ? "#27273f" : ringColor + "30"}
              strokeWidth={3}
            />
            {/* Progress arc */}
            {(isInProgress || isCompleted) && (
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={nodeSize / 2 + 2}
                fill="none"
                stroke={ringColor}
                strokeWidth={3}
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * (nodeSize / 2 + 2)}`}
                strokeDashoffset={`${2 * Math.PI * (nodeSize / 2 + 2) * (1 - pct / 100)}`}
                className="transition-all duration-700"
              />
            )}
          </svg>

          {/* Inner circle */}
          <div
            className={`absolute inset-1 rounded-full flex items-center justify-center transition-all duration-300 ${
              !isLocked ? "group-hover:scale-105 group-hover:shadow-lg" : ""
            }`}
            style={{
              background: isCompleted
                ? "linear-gradient(135deg, #22c55e, #16a34a)"
                : isInProgress
                ? `linear-gradient(135deg, ${subjectColor}, ${subjectColor}cc)`
                : isAvailable
                ? `linear-gradient(135deg, ${subjectColor}40, ${subjectColor}20)`
                : "#1a1a24",
              border: `2px solid ${isLocked ? "#374151" : bgColor}`,
              boxShadow: isAvailable || isInProgress ? `0 0 20px ${subjectColor}30` : "none",
            }}
          >
            {isLocked ? (
              <Lock className="w-5 h-5 text-foreground/30" />
            ) : isCompleted ? (
              <Check className="w-6 h-6 text-white" strokeWidth={3} />
            ) : isInProgress ? (
              <Play className="w-5 h-5 text-white ml-0.5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" style={{ color: subjectColor }} />
            )}
          </div>

          {/* XP badge */}
          {topic.progress.xpEarned > 0 && (
            <div className="absolute -top-1 -right-1 flex items-center gap-0.5 bg-amber-500/20 border border-amber-500/30 rounded-full px-1.5 py-0.5">
              <Zap className="w-2.5 h-2.5 text-amber-400" />
              <span className="text-[9px] font-bold text-amber-400">{topic.progress.xpEarned}</span>
            </div>
          )}
        </div>

        {/* Topic label */}
        <span className={`text-xs font-medium text-center max-w-[120px] leading-tight mt-1 ${
          isLocked ? "text-foreground/30" : "text-foreground/80"
        }`}>
          {topic.name}
        </span>

        {/* Stars */}
        {stars > 0 && (
          <div className="flex gap-0.5 mt-0.5">
            {[1, 2, 3].map((i) => (
              <Star
                key={i}
                className={`w-3 h-3 ${i <= stars ? "text-amber-400 fill-amber-400" : "text-foreground/15"}`}
              />
            ))}
          </div>
        )}

        {/* MCQ count badge */}
        {!isLocked && topic.mcqCount > 0 && (
          <span className="text-[9px] text-foreground/30 mt-0.5">{topic.mcqCount} MCQs</span>
        )}
      </Wrapper>
    </div>
  )
}
