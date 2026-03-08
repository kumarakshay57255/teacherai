# Implementation Plan: Teacher AI Platform — March 2026 Launch

**Timeline:** ~22 days (March 8 → March 31)
**Priority:** Ship core student experience first, polish later

---

## Phase 1: Roadmap Core (Days 1-5) — MUST SHIP

### Task 1.1: Backend — Chapter/Level data model
- Add `Chapter` entity between Subject and Topic
- Fields: `id, subjectId, name, order, description`
- Topic gets new field: `chapterId`
- Chapter `order` = Level number on roadmap
- API: `GET /chapters/:subjectId` → returns chapters with topics nested

### Task 1.2: Roadmap page `/roadmap`
- `SubjectTabs.tsx` — horizontal pills reusing existing subject list
- `RoadmapPath.tsx` — vertical scrolling container
- `LevelDivider.tsx` — "Level X" badge + "Jump to Level" button
- `RoadmapNode.tsx` — topic card (gradient bg, play button, lesson/MCQ count, stars)
- Connector lines between nodes (CSS `::before` pseudo-elements)
- Alternating layout: Level 1 = centered, Level 2+ = side-by-side cards
- Fetch data from `progressApi.getRoadmap(subjectId)`
- Card click → navigates to `/roadmap/[topicId]`

### Task 1.3: Dashboard update
- Add "View Roadmap" button per subject on student dashboard
- Links to `/roadmap?subject={subjectId}`

### Task 1.4: Sidebar navigation
- Add "Roadmap" link to student sidebar between Dashboard and Settings

---

## Phase 2: Topic Hub + Quiz (Days 5-9) — MUST SHIP

### Task 2.1: Topic Hub page `/roadmap/[topicId]`
- `TopicHub.tsx` — 5 activity cards in a grid
- `ActivityCard.tsx` — reusable card (icon, title, subtitle, status, XP badge)
- Cards:
  - Learn → links to `/tutor` with topic pre-selected
  - Quiz → links to `/roadmap/[topicId]/quiz`
  - Notes → opens `NotesPanel.tsx` inline (API call)
  - Video → opens `VideoPlayer.tsx` inline (YouTube embed)
  - Progress → `ProgressRing.tsx` SVG donut
- Back button → returns to roadmap
- Show topic name, level, star rating at top

### Task 2.2: Quiz system `/roadmap/[topicId]/quiz`
- `QuizInterface.tsx` — one question at a time, A/B/C/D options
- Question counter (1/15), timer optional
- On answer: instant feedback (green flash correct, red shake + show answer wrong)
- Next button after feedback
- `QuizResults.tsx` — end screen: score, correct/wrong count, time, XP earned
- Retry button → resets quiz
- API: `quizApi.getQuestions(topicId)`, `quizApi.submitQuiz(topicId, answers)`

### Task 2.3: Notes panel
- `NotesPanel.tsx` — renders AI-generated markdown summary
- API: `notesApi.getNotes(topicId)` → cached on backend
- Loading skeleton while fetching
- Clean typography, good for quick revision

### Task 2.4: Video player
- `VideoPlayer.tsx` — YouTube iframe embed
- Takes `videoUrl` from topic data (admin-uploaded)
- Fallback: "Video coming soon" placeholder if no URL
- Mark as watched on 80%+ view time (use YouTube iframe API)

---

## Phase 3: Gamification Sidebar (Days 9-12) — MUST SHIP

### Task 3.1: Progress tracking backend
- Track per-topic: `learnDone`, `quizBestScore`, `notesViewed`, `videoWatched`
- XP system: Learn=10, Quiz=20, Notes=5, Video=5
- Daily XP aggregation + streak tracking
- API: `progressApi.updateActivity()`, `gamificationApi.getStats()`

### Task 3.2: Roadmap sidebar widgets
- `AchievementsList.tsx` — badge icon + name + progress bar (X/Y)
  - Hardcoded badge definitions, progress from API
- `DailyGoal.tsx` — three stat pills (Score, Streak, Hours Left)
  - Weekly bar chart (Mon-Sun) using simple CSS bars (no recharts needed)
- `OverallProgress.tsx` — SVG donut chart + Learn/Quiz/Notes/Video breakdown

### Task 3.3: Star rating on roadmap cards
- 0-5 stars based on quiz best score
- 0% = 0 stars, 20% = 1, 40% = 2, 60% = 3, 80% = 4, 100% = 5
- Gift icon appears below card on 100% topic completion

---

## Phase 4: Multi-Language (Days 12-15) — MUST SHIP

### Task 4.1: i18n framework
- `LanguageProvider.tsx` — React context storing current language
- `useTranslation()` hook — returns `t("key")` function
- Language persisted in `localStorage`
- 3 JSON files: `en.json`, `hi.json`, `hinglish.json`

### Task 4.2: Translate UI strings
- Extract all hardcoded strings from components
- Create translation keys for:
  - Navigation (Dashboard, Roadmap, Settings, etc.)
  - Buttons (Start Learning, Submit, Retry, etc.)
  - Labels (Level, Score, Streak, etc.)
  - Placeholders and messages
- ~150-200 keys total

### Task 4.3: Language selector in header
- Dropdown/toggle in dashboard header
- Options: English, Hindi, Hinglish
- Persists across sessions

### Task 4.4: AI response language
- Add `languagePreference` to `tutorApi.sendMessage()` payload
- Backend adds language instruction to AI system prompt
- Test with all 3 languages

---

## Phase 5: 3D Classroom (Days 15-21) — HIGH IMPACT

### Task 5.1: Install 3D dependencies + setup
- Install: `three`, `@react-three/fiber`, `@react-three/drei`
- Configure Next.js for GLB file loading
- Create `/public/models/teachers/` directory
- Create 6 teacher avatars on Avaturn, export GLB
- Apply Mixamo idle/talking animations, re-export

### Task 5.2: Classroom scene component
- `ClassroomEnvironment.tsx` — 3D room geometry (floor, walls)
  - Warm lighting setup (directional + ambient + point)
  - Fixed camera with slight perspective
- `WhiteboardMesh.tsx` — 3D plane with canvas texture
  - Port existing typewriter text to canvas → texture
  - Update texture each frame as text types
- `TeacherModel.tsx` — GLB loader + animation mixer
  - Load teacher GLB based on `selectedTeacher.id`
  - Mixamo animations: idle (default), talking (when isWriting), thinking (when isThinking)
  - Crossfade between animation states

### Task 5.3: TalkingHead lip sync integration
- Wrap TalkingHead class in React component
- Connect to TTS audio output → drives viseme blend shapes
- Sync with AI response: text arrives → TTS speaks → lip sync plays
- Fallback: if TTS off, just play gesture animations without lip sync

### Task 5.4: Replace WhiteboardPanel
- `ClassroomScene.tsx` — main container, replaces `WhiteboardPanel` in `ChatInterface.tsx`
- Canvas fills left panel (50% width)
- Loading state: show existing 2D whiteboard until 3D loads (progressive enhancement)
- Props: same as WhiteboardPanel (latestMessage, isThinking, teacher, etc.)

### Task 5.5: Voice controls
- `VoiceControls.tsx` — overlay at bottom of 3D scene
- Auto-speak toggle (ON/OFF)
- Language selector (English, Hindi, Hinglish)
- Speed control (0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x)
- `lib/voice.ts` — TTS wrapper (Google Cloud TTS with fallback to browser SpeechSynthesis)

---

## Phase 6: Admin PDF Pipeline (Days 18-22) — MUST SHIP

### Task 6.1: Backend PDF processing
- Endpoint: `POST /admin/textbook/upload`
- Accept PDF + classId + subjectId + boardId
- Pipeline:
  1. Parse PDF text (pdf-parse or similar)
  2. Send to AI: "Extract table of contents, list all chapters and topics"
  3. For each topic: "Generate 10-15 MCQs with 4 options each, mark correct answer, add explanation"
  4. For each topic: "Generate a concise revision summary (500 words max)"
  5. Save as Draft with status
- Return jobId for polling

### Task 6.2: Admin upload page `/admin/textbook-upload`
- `TextbookUploader.tsx`:
  - Class dropdown, Subject dropdown, Board dropdown
  - PDF file picker with drag-drop
  - Upload button → shows progress bar
  - Pipeline status: "Extracting chapters... Generating MCQs... Done!"

### Task 6.3: Draft review page
- `DraftReviewer.tsx`:
  - Tree view: Chapters → Topics → MCQs
  - Expand/collapse chapters
  - Edit button per item
- `TopicEditor.tsx`:
  - Edit topic name, notes content
  - Edit/delete/add MCQs
  - Add YouTube video URL
  - Reorder topics via drag (or up/down arrows)
- "Publish" button → makes roadmap live

---

## Phase 7: Polish + Testing (Days 22-28)

### Task 7.1: Mobile responsiveness
- Roadmap: single column on mobile, sidebar collapses to bottom sheet
- 3D scene: reduce quality on mobile, show 2D fallback on very low-end
- Quiz: full-width cards on mobile
- Topic Hub: 2-column grid → single column

### Task 7.2: Loading states & error handling
- Skeleton loaders for roadmap, topic hub, quiz
- Error boundaries for 3D scene (fallback to 2D)
- Retry buttons on API failures
- Empty states for no-data scenarios

### Task 7.3: Performance optimization
- Lazy load 3D scene (dynamic import)
- Preload next teacher model in background
- Cache quiz questions and notes in memory
- Image/model optimization (compress GLBs with gltf-transform)

### Task 7.4: Integration testing
- Full flow: Dashboard → Roadmap → Topic Hub → Learn/Quiz/Notes/Video
- Admin flow: Upload PDF → Review → Publish → Student sees roadmap
- Language switch: verify all 3 languages across all pages
- 3D: test on Chrome, Firefox, Safari, mobile browsers

---

## Phase 8: Pre-Launch (Days 28-31)

### Task 8.1: Seed data
- Upload NCERT books for 2-3 classes (Class 8, 9, 10) via admin pipeline
- Review and fix auto-generated MCQs
- Add YouTube video URLs for popular topics

### Task 8.2: Landing page update
- Add roadmap preview screenshot
- Add "3D AI Teachers" section
- Add "Available in Hindi & Hinglish" badge
- Update feature list

### Task 8.3: Deploy
- Build optimization (next build)
- Environment variables for production
- Deploy to Vercel/hosting
- Test all flows in production

---

## Dependencies Between Phases

```
Phase 1 (Roadmap) ──→ Phase 2 (Topic Hub + Quiz) ──→ Phase 3 (Gamification)
                                                            │
Phase 4 (Language) ← can start parallel with Phase 3 ──────┘

Phase 5 (3D) ← can start parallel with Phase 4

Phase 6 (Admin PDF) ← can start parallel with Phase 5

Phase 7 (Polish) ← after all features done

Phase 8 (Launch) ← after polish
```

**Critical path:** Phase 1 → 2 → 3 → 7 → 8
**Parallel tracks:** Phase 4, 5, 6 can overlap with each other

---

## Risk Mitigation

| Risk | Mitigation |
|------|-----------|
| 3D too heavy on low-end devices | Progressive enhancement: 2D whiteboard fallback |
| PDF parsing gives bad results | Admin review step catches errors before publish |
| TTS sounds robotic | Start with Google Cloud TTS, upgrade to ElevenLabs post-launch |
| Too many features for month-end | Phase 1-4 are non-negotiable. Phase 5 can ship with simpler 3D. Phase 6 can use manual upload as fallback. |
| Avaturn models not Indian enough | Create models in Blender with MakeHuman as backup |
