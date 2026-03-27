"use client"

import type { SceneConnection, SceneElement } from "@/lib/visual-types"

interface ConnectionRendererProps {
  connections: SceneConnection[]
  elements: SceneElement[]
  currentTime: number
  highlightedIds: Set<string>
}

function getElementPos(elements: SceneElement[], id: string) {
  const el = elements.find((e) => e.id === id)
  if (!el) return { x: 50, y: 50 }
  return { x: el.x, y: el.y }
}

export function ConnectionRenderer({
  connections,
  elements,
  currentTime,
  highlightedIds,
}: ConnectionRendererProps) {
  return (
    <>
      {/* Arrow marker definitions */}
      <defs>
        <marker
          id="arrowhead"
          markerWidth="6"
          markerHeight="4"
          refX="5"
          refY="2"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <polygon points="0 0, 6 2, 0 4" fill="rgba(255,255,255,0.5)" />
        </marker>
        <marker
          id="arrowhead-hl"
          markerWidth="6"
          markerHeight="4"
          refX="5"
          refY="2"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <polygon points="0 0, 6 2, 0 4" fill="rgba(168,85,247,0.9)" />
        </marker>
      </defs>

      {connections.map((conn, idx) => {
        const isVisible = currentTime >= conn.delay
        const isHighlighted =
          highlightedIds.has(conn.from) || highlightedIds.has(conn.to)
        const from = getElementPos(elements, conn.from)
        const to = getElementPos(elements, conn.to)

        if (!isVisible) return null

        // Calculate offset to keep arrows outside element shapes
        const dx = to.x - from.x
        const dy = to.y - from.y
        const len = Math.sqrt(dx * dx + dy * dy) || 1
        const offset = 6

        const x1 = from.x + (dx / len) * offset
        const y1 = from.y + (dy / len) * offset
        const x2 = to.x - (dx / len) * offset
        const y2 = to.y - (dy / len) * offset

        const midX = (x1 + x2) / 2
        const midY = (y1 + y2) / 2

        return (
          <g key={`conn-${idx}`} className="visual-fadeIn">
            {/* Main line */}
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isHighlighted ? "rgba(168,85,247,0.7)" : "rgba(255,255,255,0.25)"}
              strokeWidth={isHighlighted ? 0.6 : 0.35}
              strokeDasharray={conn.animate === "dash" ? "2 1.5" : "none"}
              markerEnd={isHighlighted ? "url(#arrowhead-hl)" : "url(#arrowhead)"}
            />

            {/* Animated flow dot */}
            {conn.animate === "flow" && (
              <circle r={0.8} fill={isHighlighted ? "#a855f7" : "#ffffff80"}>
                <animateMotion
                  dur="2.5s"
                  repeatCount="indefinite"
                  path={`M${x1},${y1} L${x2},${y2}`}
                />
              </circle>
            )}

            {/* Connection label */}
            {conn.label && (
              <>
                {/* Background for readability */}
                <rect
                  x={midX - conn.label.length * 0.7}
                  y={midY - 3}
                  width={conn.label.length * 1.4}
                  height={3}
                  rx={0.5}
                  fill="rgba(0,0,0,0.5)"
                />
                <text
                  x={midX}
                  y={midY - 1.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isHighlighted ? "#c084fc" : "rgba(255,255,255,0.6)"}
                  fontSize={1.8}
                  className="select-none"
                >
                  {conn.label.length > 18 ? conn.label.slice(0, 17) + "…" : conn.label}
                </text>
              </>
            )}
          </g>
        )
      })}
    </>
  )
}
