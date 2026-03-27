# Visual Teaching Canvas — Design Document

## Problem

Indian education is theoretical. Students memorize formulas and definitions without understanding how things actually work. Teacher AI should make learning practical and visual — every topic explanation should include animated visual flows so students can see concepts in action.

## Solution

Replace the text-only Whiteboard Panel with a **Visual Teaching Canvas** — an AI-powered animated scene renderer that generates topic-specific diagrams, flowcharts, and interactive visualizations in real-time as the teacher explains. A realistic 3D teacher avatar with lip sync sits in the corner, bringing the human element.

## Architecture

### Screen Layout

```
┌──────────────────────────────────────────────────────────┐
│  ┌─────────────────────────┐  ┌────────────────────────┐ │
│  │                         │  │  Chat Messages          │ │
│  │   VISUAL CANVAS (SVG)   │  │  (scrollable)           │ │
│  │                         │  │                         │ │
│  │   [animated diagram     │  │  AI text explanation    │ │
│  │    builds step by step] │  │  synced with visual     │ │
│  │                         │  │                         │ │
│  │   ┌─────┐               │  │                         │ │
│  │   │ 3D  │  ▶ ⏸ ◀▶ 🔄   │  ├────────────────────────┤ │
│  │   │Avatar│  Speed slider │  │  [Ask a question...]   │ │
│  │   └─────┘               │  │              [Send]     │ │
│  └─────────────────────────┘  └────────────────────────┘ │
│          60% width                    40% width           │
└──────────────────────────────────────────────────────────┘
```

### Data Flow

```
Student asks question
  → Backend sends to Gemini with visual scene generation prompt
  → Gemini returns { explanation, visual: { elements, connections, steps, interactive } }
  → Backend validates JSON, retries on failure, falls back to text-only
  → Frontend: Chat panel shows explanation text
  → Frontend: Visual Canvas renders scene step-by-step
  → Frontend: 3D avatar lip syncs with TTS of step narrations
  → Student interacts: click elements, adjust sliders, step through animation
```

## Scene Data Format

The AI returns structured data (not code) that the renderer interprets:

```json
{
  "explanation": "Photosynthesis converts sunlight into food energy...",
  "visual": {
    "type": "process",
    "elements": [
      { "id": "sun", "shape": "circle", "label": "Sunlight", "x": 50, "y": 10, "color": "#FFD700", "icon": "☀️", "animate": "pulse", "delay": 0 },
      { "id": "leaf", "shape": "rect", "label": "Chloroplast", "x": 50, "y": 40, "color": "#22C55E", "animate": "fadeIn", "delay": 1 },
      { "id": "water", "shape": "circle", "label": "H₂O", "x": 20, "y": 40, "color": "#3B82F6", "animate": "fadeIn", "delay": 2 },
      { "id": "glucose", "shape": "rect", "label": "C₆H₁₂O₆", "x": 50, "y": 75, "color": "#F59E0B", "animate": "grow", "delay": 4 }
    ],
    "connections": [
      { "from": "sun", "to": "leaf", "label": "Light energy", "animate": "flow", "delay": 1 },
      { "from": "water", "to": "leaf", "label": "Absorbed", "animate": "flow", "delay": 2 },
      { "from": "leaf", "to": "glucose", "label": "Produces", "animate": "flow", "delay": 4 }
    ],
    "steps": [
      { "highlight": ["sun"], "narration": "Sunlight provides the energy needed for photosynthesis", "duration": 3 },
      { "highlight": ["leaf", "water"], "narration": "The leaf absorbs water through roots and carbon dioxide from air", "duration": 4 },
      { "highlight": ["glucose"], "narration": "Inside the chloroplast, glucose is produced as food energy", "duration": 3 }
    ],
    "interactive": [
      { "elementId": "sun", "action": "slider", "label": "Light intensity", "config": { "min": 0, "max": 100, "affects": "glucose.size" } },
      { "elementId": "leaf", "action": "click-expand", "label": "See inside chloroplast", "config": {} }
    ]
  }
}
```

### Element Shapes
- `circle` — concepts, inputs, energy sources
- `rect` — processes, structures, outputs
- `diamond` — decisions, conditions
- `arrow` — standalone directional indicator
- `text` — floating label/annotation
- `line` / `curve` — custom paths (graphs, waves)

### Animation Types
| Animation | Use Case |
|-----------|----------|
| `fadeIn` | Default element appearance |
| `pulse` | Highlight active element |
| `flow` | Animated particles along arrows (energy/data flowing) |
| `grow` | Bar charts, progress fills, size increase |
| `draw` | Line draws itself (equations, graphs, geometry) |
| `shake` | Wrong answer, error emphasis |
| `glow` | Important element spotlight |
| `bounce` | Fun emphasis for younger students |

### Interactive Actions
| Action | Behavior |
|--------|----------|
| `slider` | Adjust a variable, see real-time effect on connected elements |
| `click-expand` | Click element to zoom in / show sub-diagram |
| `drag` | Reposition elements to explore relationships |
| `toggle` | Show/hide optional information layers |

## 3D Teacher Avatar

### Tech Stack (all free)
- **React Three Fiber** + **@react-three/drei** — 3D rendering in React
- **ReadyPlayerMe** — Free realistic 3D GLB avatar models
- **Mixamo** — Free animation clips (idle, talk, point, think, celebrate)
- **Web Speech API** — Built-in browser TTS (free)
- **Viseme mapping** — Lip sync from TTS phoneme events

### Avatar States
| State | Gesture | Trigger |
|-------|---------|---------|
| Idle | Gentle breathing, subtle sway | No activity |
| Talking | Lip sync + hand gestures | AI response playing |
| Pointing | Hand points toward canvas | Step highlights an element |
| Thinking | Hand on chin | AI generating response |
| Celebrating | Clap/thumbs up | Quiz correct, activity complete |

### Implementation
- Fixed overlay in bottom-left of Visual Canvas (~150x200px)
- Single GLB model (~3-5MB, cached after first load)
- Pre-baked Mixamo animation clips blended at runtime
- Lip sync maps TTS phonemes to mouth blend shapes
- Language-aware voice: English/Hindi/Hinglish per user setting
- Mute button — avatar still gestures silently

## Backend Changes

### Gemini Prompt Update
Single prompt returns both explanation + visual scene data. System prompt includes:
- Visual rules (100x100 coordinate grid, unique IDs, sequential delays)
- Element placement guidelines per visual type
- Subject-aware templates (science=process, math=equation steps, history=timeline)
- Language and persona instructions (existing Phase 4 system)

### Validation Layer
1. Parse JSON response
2. Validate: has explanation, has visual.elements, all IDs unique, positions in bounds
3. Auto-fix: clamp positions to 0-100, add missing delays
4. Retry: if parse fails, retry once with stricter prompt
5. Fallback: return explanation only, frontend shows text without visual

## Component Structure

### New Components
```
components/visual/
  VisualCanvas.tsx         — Main SVG canvas, orchestrates scene rendering
  SceneRenderer.tsx        — Maps elements[] to SVG shapes with animations
  ConnectionRenderer.tsx   — Draws animated arrows/lines between elements
  InteractiveControls.tsx  — Sliders, click handlers, drag logic
  PlaybackControls.tsx     — Play/pause/step/rewind/speed controls
  StepNarration.tsx        — Current step text overlay on canvas

components/teacher3d/
  TeacherAvatar.tsx        — React Three Fiber scene with GLB model
  AvatarAnimations.tsx     — State machine for idle/talk/point/think/celebrate
  LipSync.tsx              — Viseme mapping for mouth animation
  TTSEngine.tsx            — Text-to-speech with language support
```

### Modified
- `components/chat/ChatInterface.tsx` — Replace WhiteboardPanel with VisualCanvas + TeacherAvatar

### Deleted
- `components/chat/WhiteboardPanel.tsx` — Fully replaced

### New Dependencies
```
@react-three/fiber    — React Three.js renderer
@react-three/drei     — 3D helpers (useGLTF, useAnimations)
three                 — Three.js core
```

## Accuracy & Fallback Strategy

1. Strong prompt engineering with per-subject examples
2. JSON schema validation on every response
3. Auto-retry once on parse failure
4. Graceful fallback to text-only if visual generation fails
5. "Was this visual helpful?" feedback button for quality tracking
6. Admin can preview AI visuals for published textbook content

## What Does NOT Change
- Roadmap, Quiz, Notes, Video pages — untouched
- Settings, Admin pages — untouched
- Gamification (XP, streaks) — untouched
- Multi-language system — used by TTS and prompt, no changes needed
