"use client"

import { Brain, Clock, Mic, BookOpen, MessageCircle, TrendingUp } from "lucide-react"

const features = [
  {
    icon: Brain,
    title: "AI-Powered Tutoring",
    description: "Get personalized explanations tailored to your learning style and level. Our AI understands context and adapts its teaching approach just for you.",
    color: "from-purple-500 to-violet-600",
    glow: "rgba(124, 58, 237, 0.3)",
  },
  {
    icon: Clock,
    title: "24/7 Availability",
    description: "Study anytime, anywhere. Your AI tutor is always online — no appointments, no waiting. Get instant help whenever you need it.",
    color: "from-blue-500 to-cyan-500",
    glow: "rgba(59, 130, 246, 0.3)",
  },
  {
    icon: Mic,
    title: "Voice Interaction",
    description: "Ask questions by speaking naturally. Our speech-to-text and text-to-speech features make learning feel like a real conversation.",
    color: "from-pink-500 to-rose-500",
    glow: "rgba(236, 72, 153, 0.3)",
  },
  {
    icon: BookOpen,
    title: "Curriculum Aligned",
    description: "Content is structured around your specific board, class, and subject. Learn exactly what's in your syllabus — nothing more, nothing less.",
    color: "from-amber-500 to-orange-500",
    glow: "rgba(245, 158, 11, 0.3)",
  },
  {
    icon: MessageCircle,
    title: "Interactive Q&A",
    description: "Engage in back-and-forth conversations with your AI tutor. Ask follow-up questions, request examples, and get clarifications instantly.",
    color: "from-emerald-500 to-teal-500",
    glow: "rgba(16, 185, 129, 0.3)",
  },
  {
    icon: TrendingUp,
    title: "Track Your Progress",
    description: "Review your past sessions, revisit topics, and see how far you've come. Build confidence as you master each concept step by step.",
    color: "from-indigo-500 to-blue-600",
    glow: "rgba(99, 102, 241, 0.3)",
  },
]

export function Features() {
  return (
    <section id="features" className="py-24 bg-background relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Section header */}
        <div className="text-center mb-16 animate-fade-in">
          <span className="inline-block text-primary text-sm font-semibold uppercase tracking-widest mb-4">
            Why Teacher AI?
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Everything you need to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">
              excel
            </span>
          </h2>
          <p className="text-foreground/60 text-lg max-w-2xl mx-auto">
            Powerful features designed to make learning effective, engaging, and accessible for every student.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div
                key={feature.title}
                className="glass-card rounded-2xl p-6 group animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s`, animationFillMode: "both" }}
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-foreground/60 text-sm leading-relaxed">{feature.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
