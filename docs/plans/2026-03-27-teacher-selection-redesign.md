# Design: Teacher Selection Redesign

**Date:** 2026-03-27
**Status:** Approved

## Problem

- DiceBear `lorelei` avatars all look the same (can't tell male/female)
- Teachers locked to one subject ("Mathematics", "Physics") but AI teaches everything
- Only 3 teaching styles, boring UI
- AvatarTalk models mapped to non-Indian looking avatars

## Solution

Personality-based teachers (subject-agnostic) + better avatars + redesigned UI + gender-aware AvatarTalk integration.

## 1. Teacher Data Model

```ts
Teacher {
  id: string
  name: string
  gender: "male" | "female"
  personality: string          // "The Mentor", "The Challenger", etc.
  tagline: string
  catchphrase: string
  traits: string[]
  avatarColors: { bg: string, accent: string }
  avatarTalkModel: string
  avatarTalkFallback: string
}
```

## 2. The 6 Teachers

| Teacher | Gender | Personality | Tagline | Traits |
|---------|--------|-------------|---------|--------|
| Dr. Priya Sharma | F | The Mentor | "I'll guide you step by step" | Patient, Encouraging, Warm |
| Prof. Arjun Mehta | M | The Challenger | "Think harder. You can do it." | Pushes limits, Asks back, Competitive |
| Kavya Rao | F | The Friend | "Padhai ko fun banate hain!" | Casual, Gen-Z, Memes |
| Rohan Das | M | The Storyteller | "Every formula has a story" | Creative, Narrative, Imaginative |
| Nisha Patel | F | The Visual Thinker | "Let me draw it for you" | Diagrams-first, Step-by-step |
| Vikram Singh | M | The Speedrunner | "Exam in 2 days? Let's go." | Fast, To-the-point, Exam-focused |

## 3. Teaching Styles (kept as modifier)

- Strict & Structured
- Chill & Funny
- Story-based

## 4. Avatar Visuals

DiceBear `notionists` style with unique seeds per teacher. Each teacher gets distinct appearance + unique gradient background color.

## 5. UI Layout

- Horizontal scrollable teacher strip at top
- Selected teacher preview card (large avatar, personality, traits)
- Teaching style pills below
- Single view, no scrolling needed on desktop

## 6. AvatarTalk Mapping

| Teacher | Gender | Model | Fallback |
|---------|--------|-------|----------|
| Dr. Priya Sharma | F | indian_woman | arab_woman |
| Prof. Arjun Mehta | M | indian_man | iranian_man |
| Kavya Rao | F | indian_woman | mexican_woman |
| Rohan Das | M | indian_man | mexican_man |
| Nisha Patel | F | indian_woman | colombian_woman |
| Vikram Singh | M | indian_man | arab_man |

Personality → Emotion: Mentor→neutral, Challenger→serious, Friend→happy, Storyteller→expressive, Visual→neutral, Speedrunner→serious

## 7. Files Changed

| File | Change |
|------|--------|
| lib/teachers.ts | Rewrite — personality-based, gender, new avatars |
| components/chat/TeacherSelector.tsx | Rewrite — new UI with preview |
| src/config/avatartalk.js | Gender-based Indian model mapping |
| src/modules/tutor/tutor.service.js | Pass gender in persona |
