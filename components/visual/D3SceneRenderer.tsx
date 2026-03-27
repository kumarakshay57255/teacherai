"use client"

import { useEffect, useRef, useCallback } from "react"
import * as d3 from "d3"
import gsap from "gsap"
import type { VisualScene, SceneElement, SceneConnection } from "@/lib/visual-types"

interface D3SceneRendererProps {
  scene: VisualScene
  currentStep: number
  highlightedIds: Set<string>
  onElementClick?: (id: string) => void
}

// Color utilities
function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

// Layout: Use D3 force simulation to auto-position elements if they overlap
function computeLayout(elements: SceneElement[], connections: SceneConnection[], width: number, height: number) {
  // Create nodes from elements, scaled to pixel coordinates
  const nodes = elements.map((el) => ({
    ...el,
    fx: (el.x / 100) * width,  // Use AI positions as fixed initially
    fy: (el.y / 100) * height,
    px: (el.x / 100) * width,
    py: (el.y / 100) * height,
  }))

  // Create links
  const links = connections.map((conn) => ({
    source: conn.from,
    target: conn.to,
    label: conn.label,
    animate: conn.animate,
    delay: conn.delay,
  }))

  // Run a quick force simulation to resolve overlaps
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))

  const simulation = d3.forceSimulation(nodes)
    .force("link", d3.forceLink(links).id((d: any) => d.id).distance(120).strength(0.3))
    .force("collide", d3.forceCollide().radius(50).strength(0.8))
    .force("x", d3.forceX((d: any) => d.px).strength(0.8))
    .force("y", d3.forceY((d: any) => d.py).strength(0.8))
    .stop()

  // Run simulation ticks
  for (let i = 0; i < 100; i++) simulation.tick()

  // Clamp to bounds with padding
  const pad = 50
  nodes.forEach((n) => {
    n.fx = Math.max(pad, Math.min(width - pad, n.x ?? n.fx ?? 0))
    n.fy = Math.max(pad, Math.min(height - pad, n.y ?? n.fy ?? 0))
  })

  return { nodes, links }
}

// Draw an arrowhead marker
function ensureArrowMarkers(svg: d3.Selection<SVGSVGElement, unknown, null, undefined>) {
  const defs = svg.select("defs").empty() ? svg.append("defs") : svg.select("defs")

  if (defs.select("#arrow-normal").empty()) {
    defs.append("marker")
      .attr("id", "arrow-normal")
      .attr("viewBox", "0 0 10 6")
      .attr("refX", 10).attr("refY", 3)
      .attr("markerWidth", 10).attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,0 L10,3 L0,6 Z")
      .attr("fill", "rgba(255,255,255,0.4)")
  }

  if (defs.select("#arrow-highlight").empty()) {
    defs.append("marker")
      .attr("id", "arrow-highlight")
      .attr("viewBox", "0 0 10 6")
      .attr("refX", 10).attr("refY", 3)
      .attr("markerWidth", 10).attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,0 L10,3 L0,6 Z")
      .attr("fill", "#a855f7")
  }

  // Glow filter
  if (defs.select("#glow").empty()) {
    const filter = defs.append("filter").attr("id", "glow")
    filter.append("feGaussianBlur").attr("stdDeviation", "3").attr("result", "coloredBlur")
    const merge = filter.append("feMerge")
    merge.append("feMergeNode").attr("in", "coloredBlur")
    merge.append("feMergeNode").attr("in", "SourceGraphic")
  }
}

// Shape drawing
function drawShape(
  g: d3.Selection<SVGGElement, unknown, null, undefined>,
  el: SceneElement & { fx: number; fy: number },
  isHighlighted: boolean
) {
  const w = (el.width || 14) * 4
  const h = (el.height || 10) * 4

  g.selectAll("*").remove()

  // Background shape
  if (el.shape === "circle") {
    g.append("circle")
      .attr("r", w / 2)
      .attr("fill", hexToRgba(el.color, 0.15))
      .attr("stroke", el.color)
      .attr("stroke-width", isHighlighted ? 2.5 : 1.5)
  } else if (el.shape === "diamond") {
    const half_w = w / 2, half_h = h / 2
    g.append("polygon")
      .attr("points", `0,${-half_h} ${half_w},0 0,${half_h} ${-half_w},0`)
      .attr("fill", hexToRgba(el.color, 0.15))
      .attr("stroke", el.color)
      .attr("stroke-width", isHighlighted ? 2.5 : 1.5)
  } else {
    // rect or text
    g.append("rect")
      .attr("x", -w / 2).attr("y", -h / 2)
      .attr("width", w).attr("height", h)
      .attr("rx", 8)
      .attr("fill", hexToRgba(el.color, 0.15))
      .attr("stroke", el.color)
      .attr("stroke-width", isHighlighted ? 2.5 : 1.5)
  }

  // Icon
  if (el.icon && el.icon.trim()) {
    g.append("text")
      .attr("y", -6)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .attr("font-size", 18)
      .attr("class", "select-none")
      .text(el.icon)
  }

  // Label (wrap text)
  const label = el.label || ""
  const maxChars = 14
  const words = label.split(" ")
  const lines: string[] = []
  let cur = ""
  for (const w of words) {
    if (cur && (cur + " " + w).length > maxChars) {
      lines.push(cur)
      cur = w
    } else {
      cur = cur ? cur + " " + w : w
    }
  }
  if (cur) lines.push(cur)
  if (lines.length > 3) lines.splice(3, Infinity, lines.slice(3).join(" ").slice(0, maxChars - 1) + "…")

  const labelY = el.icon ? 10 : -((lines.length - 1) * 14) / 2
  lines.forEach((line, i) => {
    g.append("text")
      .attr("y", labelY + i * 14)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .attr("fill", "white")
      .attr("font-size", 12)
      .attr("font-weight", isHighlighted ? "600" : "400")
      .attr("class", "select-none")
      .text(line)
  })

  // Highlight glow
  if (isHighlighted) {
    g.attr("filter", "url(#glow)")
  } else {
    g.attr("filter", null)
  }
}

export function D3SceneRenderer({ scene, currentStep, highlightedIds, onElementClick }: D3SceneRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const renderedRef = useRef(false)
  const nodesRef = useRef<any[]>([])
  const linksRef = useRef<any[]>([])

  // Zoom behavior
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null)

  // Initial render
  const renderScene = useCallback(() => {
    const container = containerRef.current
    if (!container || !scene) return

    const width = container.clientWidth
    const height = container.clientHeight
    if (width === 0 || height === 0) return

    // Clear previous
    d3.select(container).select("svg").remove()

    const svg = d3.select(container)
      .append("svg")
      .attr("width", width)
      .attr("height", height)
      .attr("class", "d3-scene-svg")

    svgRef.current = svg.node()

    ensureArrowMarkers(svg)

    // Background grid
    const gridDefs = svg.select("defs")
    gridDefs.append("pattern")
      .attr("id", "dot-grid")
      .attr("width", 30).attr("height", 30)
      .attr("patternUnits", "userSpaceOnUse")
      .append("circle")
      .attr("cx", 15).attr("cy", 15).attr("r", 1)
      .attr("fill", "rgba(255,255,255,0.04)")

    // Main group (for zoom/pan)
    const mainGroup = svg.append("g").attr("class", "main-group")

    mainGroup.append("rect")
      .attr("width", width).attr("height", height)
      .attr("fill", "url(#dot-grid)")

    // Zoom/Pan
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on("zoom", (event) => {
        mainGroup.attr("transform", event.transform)
      })

    svg.call(zoom)
    zoomRef.current = zoom

    // Compute layout
    const { nodes, links } = computeLayout(scene.elements, scene.connections, width, height)
    nodesRef.current = nodes
    linksRef.current = links

    const nodeMap = new Map(nodes.map((n) => [n.id, n]))

    // Draw connections
    const linkGroup = mainGroup.append("g").attr("class", "links")

    links.forEach((link: any, i: number) => {
      const source = typeof link.source === "string" ? nodeMap.get(link.source) : link.source
      const target = typeof link.target === "string" ? nodeMap.get(link.target) : link.target
      if (!source || !target) return

      const sx = source.fx ?? source.x
      const sy = source.fy ?? source.y
      const tx = target.fx ?? target.x
      const ty = target.fy ?? target.y

      // Offset endpoints from node center
      const dx = tx - sx, dy = ty - sy
      const len = Math.sqrt(dx * dx + dy * dy) || 1
      const offset = 35
      const x1 = sx + (dx / len) * offset
      const y1 = sy + (dy / len) * offset
      const x2 = tx - (dx / len) * offset
      const y2 = ty - (dy / len) * offset

      const linkG = linkGroup.append("g")
        .attr("class", `link-${i}`)
        .attr("opacity", 0)

      // Line
      linkG.append("line")
        .attr("x1", x1).attr("y1", y1)
        .attr("x2", x2).attr("y2", y2)
        .attr("stroke", "rgba(255,255,255,0.25)")
        .attr("stroke-width", 1.5)
        .attr("stroke-dasharray", link.animate === "dash" ? "8 5" : "none")
        .attr("marker-end", "url(#arrow-normal)")
        .attr("class", "connection-line")

      // Flow particle
      if (link.animate === "flow") {
        const particle = linkG.append("circle")
          .attr("r", 3)
          .attr("fill", "rgba(168,85,247,0.6)")
          .attr("cx", x1).attr("cy", y1)

        gsap.to(particle.node(), {
          attr: { cx: x2, cy: y2 },
          duration: 2,
          repeat: -1,
          ease: "none",
          delay: (link.delay || 0) + 0.5,
        })
      }

      // Connection label
      if (link.label) {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2

        linkG.append("rect")
          .attr("x", mx - link.label.length * 3.5)
          .attr("y", my - 10)
          .attr("width", link.label.length * 7)
          .attr("height", 20)
          .attr("rx", 4)
          .attr("fill", "rgba(0,0,0,0.7)")

        linkG.append("text")
          .attr("x", mx).attr("y", my)
          .attr("text-anchor", "middle")
          .attr("dominant-baseline", "central")
          .attr("fill", "rgba(255,255,255,0.7)")
          .attr("font-size", 10)
          .text(link.label.length > 18 ? link.label.slice(0, 17) + "…" : link.label)
      }

      // Animate in with GSAP
      gsap.to(linkG.node(), {
        opacity: 1,
        duration: 0.5,
        delay: (link.delay || 0) * 0.3,
      })
    })

    // Draw nodes
    const nodeGroup = mainGroup.append("g").attr("class", "nodes")

    nodes.forEach((node) => {
      const g = nodeGroup.append("g")
        .attr("class", `node-${node.id}`)
        .attr("transform", `translate(${node.fx},${node.fy})`)
        .attr("opacity", 0)
        .attr("cursor", "pointer")
        .on("click", () => onElementClick?.(node.id))

      // Draw shape
      const isHighlighted = highlightedIds.has(node.id)
      drawShape(g as any, node, isHighlighted)

      // GSAP entrance animation
      const delay = (node.delay || 0) * 0.3

      if (node.animate === "grow") {
        gsap.fromTo(g.node(), { scale: 0, transformOrigin: "center" }, {
          scale: 1, opacity: 1, duration: 0.6, delay, ease: "back.out(1.7)"
        })
      } else if (node.animate === "bounce") {
        gsap.fromTo(g.node(), { y: -30, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.5, delay, ease: "bounce.out"
        })
      } else {
        // fadeIn default
        gsap.to(g.node(), { opacity: 1, duration: 0.5, delay, ease: "power2.out" })
      }

      // Looping animations for certain types
      if (node.animate === "pulse") {
        gsap.to(g.node(), {
          scale: 1.05, duration: 1, repeat: -1, yoyo: true, delay: delay + 0.5,
          ease: "sine.inOut", transformOrigin: "center"
        })
      } else if (node.animate === "glow") {
        // Handled by highlight filter
      }

      // Make draggable
      const dragBehavior = d3.drag<SVGGElement, unknown>()
        .on("drag", (event) => {
          g.attr("transform", `translate(${event.x},${event.y})`)
          node.fx = event.x
          node.fy = event.y
          // Update connected links
          updateConnections(mainGroup, nodes, links, highlightedIds)
        })

      g.call(dragBehavior as any)

      // Hover tooltip
      g.on("mouseenter", function () {
        gsap.to(this, { scale: 1.08, duration: 0.2, transformOrigin: "center" })
      }).on("mouseleave", function () {
        gsap.to(this, { scale: 1, duration: 0.2, transformOrigin: "center" })
      })
    })

    renderedRef.current = true
  }, [scene, highlightedIds, onElementClick])

  // Update connections when nodes are dragged
  function updateConnections(
    mainGroup: d3.Selection<SVGGElement, unknown, null, undefined>,
    nodes: any[],
    links: any[],
    highlighted: Set<string>
  ) {
    const nodeMap = new Map(nodes.map((n) => [n.id, n]))

    links.forEach((link: any, i: number) => {
      const source = typeof link.source === "string" ? nodeMap.get(link.source) : nodeMap.get(link.source?.id)
      const target = typeof link.target === "string" ? nodeMap.get(link.target) : nodeMap.get(link.target?.id)
      if (!source || !target) return

      const sx = source.fx, sy = source.fy
      const tx = target.fx, ty = target.fy
      const dx = tx - sx, dy = ty - sy
      const len = Math.sqrt(dx * dx + dy * dy) || 1
      const offset = 35

      const x1 = sx + (dx / len) * offset
      const y1 = sy + (dy / len) * offset
      const x2 = tx - (dx / len) * offset
      const y2 = ty - (dy / len) * offset

      mainGroup.select(`.link-${i} .connection-line`)
        .attr("x1", x1).attr("y1", y1)
        .attr("x2", x2).attr("y2", y2)
    })
  }

  // Render on scene change
  useEffect(() => {
    if (!scene) return
    renderedRef.current = false
    // Small delay to ensure container is sized
    const timeout = setTimeout(renderScene, 50)
    return () => clearTimeout(timeout)
  }, [scene, renderScene])

  // Update highlights when step changes
  useEffect(() => {
    if (!svgRef.current || !scene) return

    const svg = d3.select(svgRef.current)

    scene.elements.forEach((el) => {
      const g = svg.select(`.node-${el.id}`)
      if (g.empty()) return

      const isHighlighted = highlightedIds.has(el.id)

      if (isHighlighted) {
        gsap.to(g.node(), { scale: 1.1, duration: 0.3, transformOrigin: "center" })
        g.attr("filter", "url(#glow)")
        g.select("circle, rect, polygon")
          .attr("stroke-width", 2.5)
      } else {
        gsap.to(g.node(), { scale: 1, duration: 0.3, transformOrigin: "center" })
        g.attr("filter", null)
        g.select("circle, rect, polygon")
          .attr("stroke-width", 1.5)
      }
    })

    // Update connection highlights
    scene.connections.forEach((conn, i) => {
      const isHL = highlightedIds.has(conn.from) || highlightedIds.has(conn.to)
      const line = svg.select(`.link-${i} .connection-line`)
      line
        .attr("stroke", isHL ? "rgba(168,85,247,0.7)" : "rgba(255,255,255,0.25)")
        .attr("stroke-width", isHL ? 2.5 : 1.5)
        .attr("marker-end", isHL ? "url(#arrow-highlight)" : "url(#arrow-normal)")
    })
  }, [highlightedIds, scene])

  // Handle resize
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const observer = new ResizeObserver(() => {
      if (scene) renderScene()
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [scene, renderScene])

  return (
    <div
      ref={containerRef}
      className="w-full h-full"
      style={{ minHeight: 300, touchAction: "none" }}
    />
  )
}
