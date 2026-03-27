# Design: Curriculum Seeding, Admin CRUD & Gamified Roadmap

**Date:** 2026-03-27
**Status:** Approved

## Overview

Populate the database with real NCERT curriculum content, build admin CRUD with AI-generate capabilities, and replace the current roadmap with a gamified Duolingo-style learning path.

## 1. Database Changes

### Add `boardVariant` to Chapter and Topic
- Type: String, default `"all"`
- Values: `"all"` (common across boards), `"cbse"`, `"icse"`, `"state"`
- Roadmap filters: `WHERE boardVariant IN ('all', <student's board>)`
- Students only see content relevant to their registered board

### Add missing subjects (10 total for Classes 5-12)
- Classes 5-10: Mathematics, Science, English, Hindi, Social Science, Computer Science, Sanskrit, Economics, Accountancy, Business Studies
- Classes 11-12: Split Science into Physics, Chemistry, Biology; Split Social Science into History, Geography, Civics + add Political Science

## 2. Curriculum Seeding via NCERT PDFs

Use the existing textbook PDF pipeline instead of raw AI generation:
1. Script downloads NCERT textbook PDFs from ncert.nic.in (Class 5-12, all subjects)
2. Auto-uploads through `/textbook/upload` endpoint
3. Gemini extracts chapters, topics, notes, MCQs from actual textbooks
4. Admin reviews in textbook draft page
5. Publish to DB

Benefits: Real NCERT content (not hallucinated), less API cost, reuses existing pipeline.

ICSE differences: Tag extra ICSE-only topics with `boardVariant: "icse"` post-publish, or upload ICSE PDFs separately.

## 3. Admin CRUD Panel (Smart CRUD)

### Subjects Page (rewrite from mock)
- Real subjects from DB, grouped by class
- Add/Edit/Delete subject with forms
- Shows chapter count, topic count per subject

### Curriculum Management (new page)
- Tree view: Subject > Chapters > Topics
- Inline edit names, reorder with up/down
- Add chapter/topic forms
- Board variant dropdown (All/CBSE/ICSE/State)

### Quiz Management
- View quiz questions per topic
- Add/Edit/Delete individual questions
- **"AI Generate" button** — Gemini generates 10 MCQs, admin reviews and saves

### Notes Management
- View/edit notes per topic
- **"AI Generate Notes" button** — Gemini generates notes, admin reviews and publishes

### Backend APIs
```
POST   /admin/subjects          — Create subject
PUT    /admin/subjects/:id      — Update subject
DELETE /admin/subjects/:id      — Delete subject
POST   /admin/chapters          — Create chapter
PUT    /admin/chapters/:id      — Update chapter
DELETE /admin/chapters/:id      — Delete chapter
POST   /admin/topics            — Create topic
PUT    /admin/topics/:id        — Update topic
DELETE /admin/topics/:id        — Delete topic
POST   /admin/quiz              — Create quiz question
PUT    /admin/quiz/:id          — Update quiz question
DELETE /admin/quiz/:id          — Delete quiz question
POST   /admin/quiz/generate     — AI-generate quiz for topic
POST   /admin/notes/:topicId    — Save/update notes
POST   /admin/notes/generate    — AI-generate notes for topic
```

## 4. Gamified Duolingo-Style Roadmap

### Visual Design
- Winding S-curve path (not straight vertical)
- Circular topic nodes on the path
- Color states:
  - Locked (gray) — prerequisite not met
  - Available (purple outline) — ready to start
  - In-Progress (purple half-fill) — started but not completed
  - Completed (green with checkmark)
- Chapter dividers as horizontal banners
- Animated with GSAP — nodes pop in on scroll, particles flow along completed paths

### Gamification
- XP per activity: Learn +10, Quiz 100% +30, Notes +5
- Daily streak with fire animation
- Level-up animation on chapter completion
- Achievement badges
- Progress ring per chapter

### Unlocking Mechanic
- First topic of each chapter always unlocked
- Next topic unlocks when previous topic's Learn is done
- Quiz unlocks after Learn
- Sequential learning flow

## 5. Files Changed

| Area | File | Change |
|------|------|--------|
| Schema | `schema.prisma` | Add `boardVariant` to Chapter, Topic |
| Seed | `prisma/seed-subjects.js` | Add missing subjects to existing classes |
| Download | `scripts/download-ncert.js` | Download NCERT PDFs |
| Backend | `admin.service.js` | Add CRUD + AI generate |
| Backend | `admin.routes.js` | Add CRUD + generate routes |
| Backend | `admin.controller.js` | Add CRUD + generate handlers |
| Backend | `progress.service.js` | Filter roadmap by boardVariant |
| Frontend | `app/admin/subjects/page.tsx` | Rewrite with real data + CRUD |
| Frontend | `app/admin/curriculum/page.tsx` | New — chapter/topic/quiz mgmt |
| Frontend | `app/roadmap/page.tsx` | Rewrite — gamified path |
| Frontend | `components/roadmap/*` | Rewrite — S-curve, animated nodes |
