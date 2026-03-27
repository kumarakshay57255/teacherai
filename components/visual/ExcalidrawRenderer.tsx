"use client"

import { useEffect, useState, useCallback } from "react"
import type { ExcalidrawSceneData } from "@/lib/visual-types"

interface ExcalidrawRendererProps {
  sceneData: ExcalidrawSceneData
}

// Dynamically import Excalidraw (it's heavy and SSR-incompatible)
let ExcalidrawComponent: any = null

export function ExcalidrawRenderer({ sceneData }: ExcalidrawRendererProps) {
  const [loaded, setLoaded] = useState(false)
  const [excalidrawAPI, setExcalidrawAPI] = useState<any>(null)

  // Load Excalidraw dynamically
  useEffect(() => {
    if (ExcalidrawComponent) {
      setLoaded(true)
      return
    }

    import("@excalidraw/excalidraw").then((mod) => {
      ExcalidrawComponent = mod.Excalidraw
      setLoaded(true)
    }).catch((err) => {
      console.error("Failed to load Excalidraw:", err)
    })
  }, [])

  // Update scene when data changes
  useEffect(() => {
    if (!excalidrawAPI || !sceneData?.elements) return

    // Convert our simplified format to Excalidraw's full format
    const elements = sceneData.elements.map((el) => ({
      ...el,
      version: 1,
      versionNonce: Math.random() * 1000000 | 0,
      isDeleted: false,
      groupIds: [],
      boundElements: el.boundElements || null,
      updated: Date.now(),
      link: null,
      locked: false,
      seed: Math.random() * 1000000 | 0,
      angle: 0,
      ...(el.type === "text" ? {
        text: el.text || "",
        fontSize: el.fontSize || 20,
        fontFamily: el.fontFamily || 1,
        textAlign: el.textAlign || "center",
        verticalAlign: "middle",
        containerId: null,
        originalText: el.text || "",
        lineHeight: 1.25,
      } : {}),
      ...(el.type === "arrow" || el.type === "line" ? {
        points: [[0, 0], [el.width, el.height]],
        startBinding: el.startBinding || null,
        endBinding: el.endBinding || null,
        lastCommittedPoint: null,
        startArrowhead: null,
        endArrowhead: el.type === "arrow" ? "arrow" : null,
      } : {}),
    }))

    excalidrawAPI.updateScene({ elements })
    excalidrawAPI.scrollToContent(elements, { fitToContent: true })
  }, [sceneData, excalidrawAPI])

  const handleExcalidrawAPI = useCallback((api: any) => {
    setExcalidrawAPI(api)
  }, [])

  if (!loaded || !ExcalidrawComponent) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-white/40 text-xs">Loading whiteboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full excalidraw-container">
      <ExcalidrawComponent
        excalidrawAPI={handleExcalidrawAPI}
        theme="dark"
        UIOptions={{
          canvasActions: {
            export: false,
            loadScene: false,
            saveToActiveFile: false,
            toggleTheme: false,
          },
        }}
        viewModeEnabled={false}
        zenModeEnabled={false}
        gridModeEnabled={false}
      />
    </div>
  )
}
