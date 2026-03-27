"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import mermaid from "mermaid"

interface MermaidRendererProps {
  code: string
  onElementClick?: (id: string) => void
}

// Initialize mermaid with dark theme
mermaid.initialize({
  startOnLoad: false,
  theme: "dark",
  themeVariables: {
    primaryColor: "#7c3aed",
    primaryTextColor: "#fafafa",
    primaryBorderColor: "#a78bfa",
    lineColor: "#a78bfa",
    secondaryColor: "#1e1b4b",
    tertiaryColor: "#1a1a2e",
    background: "transparent",
    mainBkg: "#1e1b4b",
    nodeBorder: "#7c3aed",
    clusterBkg: "#1a1a2e",
    clusterBorder: "#374151",
    titleColor: "#fafafa",
    edgeLabelBackground: "#1a1a2e",
    nodeTextColor: "#fafafa",
  },
  flowchart: {
    htmlLabels: true,
    curve: "basis",
    padding: 20,
    nodeSpacing: 60,
    rankSpacing: 70,
  },
  sequence: {
    actorMargin: 50,
    noteMargin: 10,
  },
})

export function MermaidRenderer({ code, onElementClick }: MermaidRendererProps) {
  const outerRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [scale, setScale] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const isPanningRef = useRef(false)
  const lastPosRef = useRef({ x: 0, y: 0 })
  const onElementClickRef = useRef(onElementClick)
  onElementClickRef.current = onElementClick

  useEffect(() => {
    if (!containerRef.current || !outerRef.current || !code) return

    const renderDiagram = async () => {
      try {
        setError(null)
        // Clean the code
        let cleanCode = code.trim()
        if (cleanCode.startsWith("```")) {
          cleanCode = cleanCode.replace(/^```\w*\n?/, "").replace(/\n?```$/, "").trim()
        }
        cleanCode = cleanCode
          .replace(/<br\s*\/?>/gi, " ")
          .replace(/<[^>]+>/g, " ")
          .replace(/  +/g, " ")

        const id = `mermaid-${Date.now()}`
        const { svg } = await mermaid.render(id, cleanCode)

        if (!containerRef.current || !outerRef.current) return
        containerRef.current.innerHTML = svg

        const svgEl = containerRef.current.querySelector("svg")
        if (!svgEl) return

        // Remove fixed dimensions so we can measure natural size
        svgEl.removeAttribute("height")
        svgEl.removeAttribute("width")
        svgEl.style.maxWidth = "none"
        svgEl.style.height = "auto"
        svgEl.style.width = "auto"
        svgEl.style.background = "transparent"
        svgEl.style.overflow = "visible"
        svgEl.style.display = "block"

        // Measure the SVG's natural rendered size
        const svgBBox = svgEl.getBBox()
        const containerW = outerRef.current.clientWidth
        const containerH = outerRef.current.clientHeight

        // Set viewBox to the diagram's actual bounding box with padding
        const pad = 40
        const vbX = svgBBox.x - pad
        const vbY = svgBBox.y - pad
        const vbW = svgBBox.width + pad * 2
        const vbH = svgBBox.height + pad * 2
        svgEl.setAttribute("viewBox", `${vbX} ${vbY} ${vbW} ${vbH}`)

        // Fit to container while preserving aspect ratio
        const scaleX = containerW / vbW
        const scaleY = containerH / vbH
        const fitScale = Math.min(scaleX, scaleY, 1) // never zoom beyond 1x
        const finalW = vbW * fitScale
        const finalH = vbH * fitScale

        svgEl.style.width = `${finalW}px`
        svgEl.style.height = `${finalH}px`

        // Reset pan/zoom to center the diagram
        setScale(1)
        setPan({ x: 0, y: 0 })

        // Add glow filter to SVG defs
        const defs = svgEl.querySelector("defs") || document.createElementNS("http://www.w3.org/2000/svg", "defs")
        if (!svgEl.querySelector("defs")) svgEl.prepend(defs)

        const existingGlow = defs.querySelector("#mmd-glow")
        if (!existingGlow) {
          const glow = document.createElementNS("http://www.w3.org/2000/svg", "filter")
          glow.setAttribute("id", "mmd-glow")
          glow.setAttribute("x", "-50%")
          glow.setAttribute("y", "-50%")
          glow.setAttribute("width", "200%")
          glow.setAttribute("height", "200%")
          glow.innerHTML = `
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feFlood flood-color="#a78bfa" flood-opacity="0.5" result="color"/>
            <feComposite in="color" in2="blur" operator="in" result="glow"/>
            <feMerge>
              <feMergeNode in="glow"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          `
          defs.appendChild(glow)
        }

        // --- ANIMATIONS ---
        const nodes = svgEl.querySelectorAll(".node")
        const edges = svgEl.querySelectorAll(".edgePath path, .flowchart-link")
        const edgeLabels = svgEl.querySelectorAll(".edgeLabel")

        // 1. Staggered node entrance via CSS class
        nodes.forEach((node, i) => {
          const el = node as HTMLElement
          el.classList.add("mmd-node-enter")
          el.style.animationDelay = `${i * 120}ms`
          el.style.cursor = "pointer"

          // Click handler
          el.addEventListener("click", () => {
            const nodeId = el.id || el.getAttribute("data-id") || ""
            onElementClickRef.current?.(nodeId)
          })

          // Hover glow
          el.addEventListener("mouseenter", () => {
            el.style.filter = "url(#mmd-glow)"
            el.style.transition = "filter 0.2s ease"
          })
          el.addEventListener("mouseleave", () => {
            el.style.filter = "none"
          })
        })

        // 2. Edges draw-in animation
        const baseDelay = nodes.length * 120
        edges.forEach((edge, i) => {
          const pathEl = edge as SVGPathElement
          let length = 300
          try { length = pathEl.getTotalLength() || 300 } catch { /* ok */ }

          pathEl.style.strokeDasharray = `${length}`
          pathEl.style.strokeDashoffset = `${length}`
          pathEl.classList.add("mmd-edge-draw")
          pathEl.style.animationDelay = `${baseDelay + i * 150}ms`
        })

        // 3. Edge labels fade in
        edgeLabels.forEach((label, i) => {
          const el = label as HTMLElement
          el.classList.add("mmd-label-enter")
          el.style.animationDelay = `${baseDelay + i * 150 + 400}ms`
        })

        // 4. After all entrance animations, add flowing dashes to edges
        const totalAnimTime = baseDelay + edges.length * 150 + 800
        setTimeout(() => {
          edges.forEach((edge) => {
            const pathEl = edge as SVGPathElement
            pathEl.style.strokeDasharray = "8 4"
            pathEl.style.strokeDashoffset = "0"
            pathEl.classList.add("mmd-edge-flow")
          })
        }, totalAnimTime)

      } catch (err: any) {
        console.error("Mermaid render error:", err)
        setError(err.message || "Failed to render diagram")
      }
    }

    renderDiagram()
  }, [code])

  // Mouse wheel zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -0.1 : 0.1
    setScale((prev) => Math.max(0.3, Math.min(3, prev + delta)))
  }, [])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return
    isPanningRef.current = true
    lastPosRef.current = { x: e.clientX, y: e.clientY }
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanningRef.current) return
    const dx = e.clientX - lastPosRef.current.x
    const dy = e.clientY - lastPosRef.current.y
    lastPosRef.current = { x: e.clientX, y: e.clientY }
    setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }))
  }, [])

  const handleMouseUp = useCallback(() => {
    isPanningRef.current = false
  }, [])

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center text-red-400 text-sm p-4">
        <div className="text-center">
          <p className="mb-2">Diagram rendering failed</p>
          <pre className="text-xs text-white/30 bg-black/20 rounded p-2 max-w-md overflow-auto">{error}</pre>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={outerRef}
      className="w-full h-full overflow-hidden cursor-grab active:cursor-grabbing"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div
        ref={containerRef}
        className="w-full h-full flex items-center justify-center mermaid-container"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          transformOrigin: "center center",
          transition: isPanningRef.current ? "none" : "transform 0.1s ease-out",
        }}
      />
    </div>
  )
}
