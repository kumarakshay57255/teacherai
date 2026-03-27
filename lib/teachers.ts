export interface Teacher {
  id: string
  name: string
  gender: "male" | "female"
  personality: string
  tagline: string
  catchphrase: string
  traits: string[]
  emoji: string
  avatarUrl: string
  avatarColors: { bg: string; accent: string }
  avatarTalkModel: string
  avatarTalkFallback: string
}

export type TeachingStyle = "Strict & Structured" | "Chill & Funny" | "Story-based"

export const TEACHING_STYLES: { id: TeachingStyle; label: string; description: string; icon: string }[] = [
  {
    id: "Strict & Structured",
    label: "Strict & Structured",
    description: "Formal, tests you after every explanation",
    icon: "📋",
  },
  {
    id: "Chill & Funny",
    label: "Chill & Funny",
    description: "Casual, jokes, relatable Indian student life",
    icon: "😄",
  },
  {
    id: "Story-based",
    label: "Story-based",
    description: "Every concept becomes a story with characters",
    icon: "📖",
  },
]

function buildAvatarUrl(seed: string, style: "notionists" | "notionists-neutral" = "notionists"): string {
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}&backgroundColor=transparent`
}

export const TEACHERS: Teacher[] = [
  {
    id: "dr-priya-sharma",
    name: "Dr. Priya Sharma",
    gender: "female",
    personality: "The Mentor",
    tagline: "I'll guide you step by step",
    catchphrase: "Take your time. Understanding matters more than speed.",
    traits: ["Patient", "Encouraging", "Warm"],
    emoji: "🤗",
    avatarUrl: buildAvatarUrl("Priya Sharma Teacher Mentor"),
    avatarColors: { bg: "#7c3aed", accent: "#a78bfa" },
    avatarTalkModel: "indian_woman",
    avatarTalkFallback: "arab_woman",
  },
  {
    id: "prof-arjun-mehta",
    name: "Prof. Arjun Mehta",
    gender: "male",
    personality: "The Challenger",
    tagline: "Think harder. You can do it.",
    catchphrase: "Don't just memorize — understand WHY it works.",
    traits: ["Pushes Limits", "Asks Back", "Competitive"],
    emoji: "💪",
    avatarUrl: buildAvatarUrl("Arjun Mehta Professor Challenger"),
    avatarColors: { bg: "#dc2626", accent: "#f87171" },
    avatarTalkModel: "indian_man",
    avatarTalkFallback: "iranian_man",
  },
  {
    id: "kavya-rao",
    name: "Kavya Rao",
    gender: "female",
    personality: "The Friend",
    tagline: "Padhai ko fun banate hain!",
    catchphrase: "Bro, this concept is actually so cool once you get it!",
    traits: ["Casual", "Gen-Z Vibes", "Relatable"],
    emoji: "🤝",
    avatarUrl: buildAvatarUrl("Kavya Rao Friend Casual Young"),
    avatarColors: { bg: "#059669", accent: "#34d399" },
    avatarTalkModel: "indian_woman",
    avatarTalkFallback: "mexican_woman",
  },
  {
    id: "rohan-das",
    name: "Rohan Das",
    gender: "male",
    personality: "The Storyteller",
    tagline: "Every formula has a story",
    catchphrase: "Let me tell you a story about how this concept was discovered...",
    traits: ["Creative", "Narrative", "Imaginative"],
    emoji: "📖",
    avatarUrl: buildAvatarUrl("Rohan Das Storyteller Creative"),
    avatarColors: { bg: "#d97706", accent: "#fbbf24" },
    avatarTalkModel: "indian_man",
    avatarTalkFallback: "mexican_man",
  },
  {
    id: "nisha-patel",
    name: "Nisha Patel",
    gender: "female",
    personality: "The Visual Thinker",
    tagline: "Let me draw it for you",
    catchphrase: "A good diagram is worth a thousand words.",
    traits: ["Diagrams-First", "Step-by-Step", "Crystal Clear"],
    emoji: "🎨",
    avatarUrl: buildAvatarUrl("Nisha Patel Visual Artistic"),
    avatarColors: { bg: "#2563eb", accent: "#60a5fa" },
    avatarTalkModel: "indian_woman",
    avatarTalkFallback: "colombian_woman",
  },
  {
    id: "vikram-singh",
    name: "Vikram Singh",
    gender: "male",
    personality: "The Speedrunner",
    tagline: "Exam in 2 days? Let's go.",
    catchphrase: "No fluff. Here's what you need to know for the exam.",
    traits: ["Fast", "To-the-Point", "Exam-Focused"],
    emoji: "⚡",
    avatarUrl: buildAvatarUrl("Vikram Singh Speed Fast Exam"),
    avatarColors: { bg: "#7c3aed", accent: "#c084fc" },
    avatarTalkModel: "indian_man",
    avatarTalkFallback: "arab_man",
  },
]
