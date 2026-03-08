# Design: Learning Roadmap + 3D Classroom + Multi-Language System

**Date:** 2026-03-08
**Status:** Approved
**Target:** Month-end launch (March 2026)

---

## 1. InterviewBit-Style Learning Roadmap

### Architecture

- **Route:** `/roadmap` (main), `/roadmap/[topicId]` (topic hub), `/roadmap/[topicId]/quiz` (quiz)
- **Layout:** Two-column — roadmap path (65%) + stats sidebar (35%)
- **Level system:** Chapter = Level (auto-mapped from PDF upload order)

### Visual Design

- Vertical scrolling path with topic cards connected by glowing lines
- Level 1 has 1 card centered, Level 2+ has 1-2 cards side-by-side branching
- "Jump to Level X" shortcut buttons between levels
- Cards show: topic name, play button, lesson count, MCQ count, star rating (0-5)
- Card states: completed (green glow), in-progress (purple pulse), not-started (dimmed)
- Gift icon below completed cards (badge reward)

### Right Sidebar Widgets

1. **Achievements** — badges with progress bars (Subject Beginner/Pro/Master, Quiz Champion, Streak King, Night Owl, Early Bird)
2. **Daily Goal** — Day's Score (XP), Day Streak, Hours Left, weekly bar chart (Mon-Sun)
3. **Your Progress** — donut chart with Learn/Quiz/Notes/Video breakdown

### Topic Hub (on card click)

5 activity cards:
- **Learn** — opens AI tutor chat with topic pre-selected (+10 XP)
- **Quiz** — 10-15 MCQs, one at a time, instant feedback, score screen (+20 XP)
- **Notes** — AI-generated revision summary (+5 XP)
- **Video** — embedded YouTube (admin-uploaded URL) (+5 XP)
- **Progress Ring** — SVG donut showing % across all 4 activities (25% weight each)

### Soft Guidance

- All topics visible and clickable (not locked)
- Recommended path highlighted
- Completed topics show checkmarks

---

## 2. PDF-to-Roadmap Auto Pipeline (Admin)

### Flow

1. Admin selects Class + Subject + Board (NCERT/ICSE)
2. Uploads full textbook PDF
3. Backend AI pipeline:
   - Parse PDF → extract text by pages
   - Detect Table of Contents → extract chapters
   - Extract topics within each chapter
   - Generate summary/notes per topic
   - Generate 10-15 MCQs per topic (question + 4 options + correct answer + explanation)
   - Auto-assign chapter order = level number
4. Save as Draft — admin reviews in a tree view
5. Admin can edit chapter names, topic names, reorder, fix MCQs, add video URLs
6. Admin hits "Publish" → roadmap goes live for students

### Admin API

```
adminApi.uploadTextbook(file, classId, subjectId, boardId)
adminApi.getPipelineStatus(jobId)
adminApi.getDraftRoadmap(classId, subjectId)
adminApi.editDraftTopic(topicId, data)
adminApi.publishRoadmap(classId, subjectId)
adminApi.setTopicVideo(topicId, videoUrl)
```

---

## 3. 3D Realistic Classroom Scene

### Tech Stack

| Layer | Tool | Cost |
|-------|------|------|
| 3D Models | Avaturn (avaturn.me) | Free |
| Animations | Mixamo (mixamo.com) | Free |
| Lip Sync | TalkingHead (open-source) | Free |
| Rendering | React Three Fiber + drei | Free |
| Voice/TTS | Google Cloud TTS / Browser SpeechSynthesis | Free tier |

### Scene Elements

- **Classroom environment:** 3D room with floor, walls, warm lighting
- **Whiteboard:** 3D plane with dynamic text texture (typewriter effect)
- **Teacher model:** Avaturn GLB (~40K triangles, 2-4MB each), Mixamo rigged
- **Animations:** Idle (breathing + blinking), Teaching (gestures + lip sync), Thinking (arms crossed)
- **Camera:** Fixed angle with slight depth-of-field
- **Lighting:** 1 directional + 1 ambient + 1 point light on board

### 6 Teacher Models

| Teacher | Look |
|---------|------|
| Dr. Priya Sharma | Indian woman, formal saree, glasses |
| Prof. Arjun Mehta | Indian man, lab coat, salt-pepper hair |
| Dr. Nisha Patel | Indian woman, kurta, young |
| Ms. Kavya Rao | Indian woman, casual western, friendly |
| Mr. Rohan Das | Indian man, formal shirt, young |
| Sunita Joshi | Indian woman, traditional, warm |

GLB files stored in `/public/models/teachers/`.

---

## 4. Multi-Language System (English + Hindi + Hinglish)

### Layer 1: UI Language Toggle

- 3 options: English (default), Hindi, Hinglish
- i18n files: `lib/i18n/en.json`, `hi.json`, `hinglish.json`
- React context `LanguageProvider` + `useTranslation()` hook

### Layer 2: AI Teacher Response Language

| Selection | Backend prompt |
|-----------|---------------|
| English | "Respond in clear, simple English suitable for Indian school students" |
| Hindi | "Respond in pure Hindi using Devanagari script" |
| Hinglish | "Respond in Hinglish — mix Hindi and English naturally like an Indian teacher in class" |

### Layer 3: Voice (TTS) with Accent

| Language | TTS Voice | Accent |
|----------|-----------|--------|
| English | en-US | Standard neutral English |
| English (Indian) | en-IN | Indian-accented English |
| Hindi | hi-IN | Pure Hindi |
| Hinglish | en-IN | Indian English (AI response is Hinglish) |

Voice controls: Auto-speak ON/OFF, Language selector, Speed (0.5x-2x)

---

## 5. Gamification

- **XP system:** Learn=10, Quiz=20, Notes=5, Video=5 per topic
- **Daily goal:** 200 XP/day default, configurable
- **Streaks:** Consecutive days active
- **Badges:** Subject Beginner/Pro/Master, Quiz Champion, Streak King, Night Owl, Early Bird
- **Star rating:** Per topic, 0-5 stars based on quiz best score

---

## 6. New File Structure

```
app/roadmap/page.tsx
app/roadmap/[topicId]/page.tsx
app/roadmap/[topicId]/quiz/page.tsx
app/admin/textbook-upload/page.tsx
components/roadmap/RoadmapPath.tsx
components/roadmap/RoadmapNode.tsx
components/roadmap/LevelDivider.tsx
components/roadmap/SubjectTabs.tsx
components/roadmap/TopicHub.tsx
components/roadmap/ActivityCard.tsx
components/roadmap/ProgressRing.tsx
components/roadmap/AchievementsList.tsx
components/roadmap/DailyGoal.tsx
components/roadmap/OverallProgress.tsx
components/roadmap/NotesPanel.tsx
components/roadmap/VideoPlayer.tsx
components/quiz/QuizInterface.tsx
components/quiz/QuizResults.tsx
components/classroom/ClassroomScene.tsx
components/classroom/TeacherModel.tsx
components/classroom/WhiteboardMesh.tsx
components/classroom/ClassroomEnvironment.tsx
components/classroom/VoiceControls.tsx
components/i18n/LanguageProvider.tsx
components/admin/TextbookUploader.tsx
components/admin/DraftReviewer.tsx
components/admin/TopicEditor.tsx
lib/i18n/en.json
lib/i18n/hi.json
lib/i18n/hinglish.json
lib/voice.ts
public/models/teachers/*.glb
```

## 7. New Dependencies

```
@react-three/fiber, @react-three/drei, three, @types/three, talkinghead
```

## 8. New Backend APIs Needed

```
progressApi.getRoadmap(subjectId)
progressApi.updateActivity(topicId, type)
quizApi.getQuestions(topicId)
quizApi.submitQuiz(topicId, answers)
notesApi.getNotes(topicId)
gamificationApi.getStats()
gamificationApi.getAchievements()
adminApi.uploadTextbook(file, classId, subjectId, boardId)
adminApi.getPipelineStatus(jobId)
adminApi.getDraftRoadmap(classId, subjectId)
adminApi.editDraftTopic(topicId, data)
adminApi.publishRoadmap(classId, subjectId)
adminApi.setTopicVideo(topicId, videoUrl)
```
