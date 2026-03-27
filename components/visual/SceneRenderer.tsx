"use client"

import type { SceneElement } from "@/lib/visual-types"

interface SceneRendererProps {
  elements: SceneElement[]
  currentTime: number
  highlightedIds: Set<string>
  onElementClick?: (id: string) => void
  interactiveScales?: Record<string, number>
}

function getAnimationClass(animate: string, isVisible: boolean, isHighlighted: boolean): string {
  if (!isVisible) return "opacity-0"
  const base = isHighlighted ? "visual-highlighted" : ""
  switch (animate) {
    case "pulse": return `${base} visual-pulse`
    case "glow": return `${base} visual-glow`
    case "bounce": return `${base} visual-bounce`
    case "shake": return `${base} visual-shake`
    case "grow": return `${base} visual-grow`
    default: return `${base} visual-fadeIn`
  }
}

// Truncate label to fit inside shapes
function truncateLabel(label: string, maxChars: number): string {
  if (label.length <= maxChars) return label
  return label.slice(0, maxChars - 1) + "…"
}

// Split long label into multiple lines
function splitLabel(label: string, maxPerLine: number): string[] {
  if (label.length <= maxPerLine) return [label]
  const words = label.split(" ")
  const lines: string[] = []
  let current = ""
  for (const word of words) {
    if (current && (current + " " + word).length > maxPerLine) {
      lines.push(current)
      current = word
    } else {
      current = current ? current + " " + word : word
    }
  }
  if (current) lines.push(current)
  // Max 3 lines
  if (lines.length > 3) {
    return [...lines.slice(0, 2), truncateLabel(lines.slice(2).join(" "), maxPerLine)]
  }
  return lines
}

function ElementShape({
  el,
  isVisible,
  isHighlighted,
  onClick,
  scale = 1,
}: {
  el: SceneElement
  isVisible: boolean
  isHighlighted: boolean
  onClick?: () => void
  scale?: number
}) {
  const animClass = getAnimationClass(el.animate, isVisible, isHighlighted)
  const cx = el.x
  const cy = el.y
  const w = (el.width || 14) * scale
  const h = (el.height || 10) * scale

  const cursor = onClick ? "cursor-pointer" : ""

  // Font sizes relative to the 100x100 viewBox
  const iconSize = 4
  const labelSize = 2.4
  const labelLines = splitLabel(el.label, 12)
  const lineHeight = 2.8

  // Vertical offset: if icon exists, shift label down
  const hasIcon = el.icon && el.icon.trim()
  const labelStartY = hasIcon ? cy + 2.5 : cy - ((labelLines.length - 1) * lineHeight) / 2

  return (
    <g
      className={`${animClass} ${cursor} transition-all duration-500`}
      onClick={onClick}
      style={{ transformOrigin: `${cx}px ${cy}px` }}
    >
      {el.shape === "circle" && (
        <circle
          cx={cx}
          cy={cy}
          r={w / 2}
          fill={el.color + "30"}
          stroke={el.color}
          strokeWidth={isHighlighted ? 0.8 : 0.4}
        />
      )}

      {el.shape === "rect" && (
        <rect
          x={cx - w / 2}
          y={cy - h / 2}
          width={w}
          height={h}
          rx={1.5}
          fill={el.color + "30"}
          stroke={el.color}
          strokeWidth={isHighlighted ? 0.8 : 0.4}
        />
      )}

      {el.shape === "diamond" && (
        <polygon
          points={`${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}`}
          fill={el.color + "30"}
          stroke={el.color}
          strokeWidth={isHighlighted ? 0.8 : 0.4}
        />
      )}

      {/* Icon — rendered as small text emoji */}
      {hasIcon && (
        <text
          x={cx}
          y={cy - 1.5}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={iconSize}
          className="select-none"
        >
          {el.icon}
        </text>
      )}

      {/* Label — multi-line support */}
      {labelLines.map((line, i) => (
        <text
          key={i}
          x={cx}
          y={labelStartY + i * lineHeight}
          textAnchor="middle"
          dominantBaseline="central"
          fill="white"
          fontSize={labelSize}
          fontWeight={isHighlighted ? "600" : "400"}
          className="select-none"
        >
          {line}
        </text>
      ))}
    </g>
  )
}

export function SceneRenderer({
  elements,
  currentTime,
  highlightedIds,
  onElementClick,
  interactiveScales,
}: SceneRendererProps) {
  return (
    <>
      {elements.map((el) => {
        const isVisible = currentTime >= el.delay
        const isHighlighted = highlightedIds.has(el.id)
        const scale = interactiveScales?.[el.id] ?? 1

        return (
          <ElementShape
            key={el.id}
            el={el}
            isVisible={isVisible}
            isHighlighted={isHighlighted}
            onClick={onElementClick ? () => onElementClick(el.id) : undefined}
            scale={scale}
          />
        )
      })}
    </>
  )
}
