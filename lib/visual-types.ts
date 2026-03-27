// ==================== VISUAL SCENE DATA TYPES ====================

export type AnimationType = "fadeIn" | "pulse" | "flow" | "grow" | "draw" | "shake" | "glow" | "bounce"
export type ShapeType = "circle" | "rect" | "diamond" | "text" | "line" | "curve"
export type InteractiveAction = "slider" | "click-expand" | "drag" | "toggle"
export type SceneType = "flowchart" | "diagram" | "graph" | "equation" | "process" | "comparison" | "timeline" | "freeform"

// Render mode determines which renderer to use
export type RenderMode = "d3" | "mermaid" | "excalidraw"

export interface SceneElement {
  id: string
  shape: ShapeType
  label: string
  x: number // 0-100
  y: number // 0-100
  width?: number
  height?: number
  color: string
  icon?: string
  animate: AnimationType
  delay: number // seconds
}

export interface SceneConnection {
  from: string
  to: string
  label?: string
  animate: "flow" | "dash" | "pulse"
  delay: number
}

export interface SceneStep {
  highlight: string[]
  narration: string
  duration: number
}

export interface SceneInteractive {
  elementId: string
  action: InteractiveAction
  label: string
  config: {
    min?: number
    max?: number
    affects?: string
    options?: string[]
  }
}

export interface VisualScene {
  type: SceneType
  renderMode?: RenderMode // which renderer to use
  mermaidCode?: string // Mermaid.js diagram syntax
  excalidrawElements?: ExcalidrawSceneData // Excalidraw scene data
  elements: SceneElement[]
  connections: SceneConnection[]
  steps: SceneStep[]
  interactive: SceneInteractive[]
}

// Excalidraw element data (simplified — Excalidraw accepts this format)
export interface ExcalidrawSceneData {
  elements: ExcalidrawElement[]
}

export interface ExcalidrawElement {
  id: string
  type: "rectangle" | "ellipse" | "diamond" | "text" | "arrow" | "line"
  x: number
  y: number
  width: number
  height: number
  strokeColor: string
  backgroundColor: string
  fillStyle: "solid" | "hachure" | "cross-hatch"
  strokeWidth: number
  roughness: number // 0 = clean, 1 = sketchy, 2 = very rough
  opacity: number
  text?: string
  fontSize?: number
  fontFamily?: number // 1=Virgil(handwritten), 2=Helvetica, 3=Cascadia
  textAlign?: "left" | "center" | "right"
  boundElements?: { type: string; id: string }[]
  startBinding?: { elementId: string }
  endBinding?: { elementId: string }
}

export interface AIVisualResponse {
  explanation: string
  visual?: VisualScene
}

// Avatar states
export type AvatarState = "idle" | "talking" | "pointing" | "thinking" | "celebrating"
