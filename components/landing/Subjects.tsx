"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"

const subjects = [
  { name: "Mathematics", emoji: "📐", description: "Algebra, Geometry, Calculus, Trigonometry and more", color: "from-blue-500/20 to-cyan-500/20", border: "border-blue-500/30" },
  { name: "Physics", emoji: "⚡", description: "Mechanics, Electricity, Optics, Thermodynamics", color: "from-yellow-500/20 to-amber-500/20", border: "border-yellow-500/30" },
  { name: "Chemistry", emoji: "⚗️", description: "Organic, Inorganic, Physical chemistry concepts", color: "from-green-500/20 to-emerald-500/20", border: "border-green-500/30" },
  { name: "Biology", emoji: "🧬", description: "Cell biology, Genetics, Human physiology and ecology", color: "from-pink-500/20 to-rose-500/20", border: "border-pink-500/30" },
  { name: "English", emoji: "📖", description: "Grammar, Writing, Comprehension and Literature", color: "from-purple-500/20 to-violet-500/20", border: "border-purple-500/30" },
  { name: "Hindi", emoji: "🇮🇳", description: "व्याकरण, साहित्य, निबंध और भाषा कौशल", color: "from-orange-500/20 to-red-500/20", border: "border-orange-500/30" },
  { name: "History", emoji: "🏛️", description: "Ancient, Medieval, Modern Indian and World History", color: "from-stone-500/20 to-zinc-500/20", border: "border-stone-500/30" },
  { name: "Geography", emoji: "🌍", description: "Physical, Human, Indian and World Geography", color: "from-teal-500/20 to-cyan-600/20", border: "border-teal-500/30" },
  { name: "Computer Science", emoji: "💻", description: "Programming, Algorithms, Networking and Databases", color: "from-indigo-500/20 to-blue-600/20", border: "border-indigo-500/30" },
  { name: "Economics", emoji: "📈", description: "Micro, Macro Economics, Statistics and Development", color: "from-lime-500/20 to-green-600/20", border: "border-lime-500/30" },
  { name: "Science", emoji: "🔬", description: "Integrated science covering Physics, Chemistry & Biology", color: "from-sky-500/20 to-blue-500/20", border: "border-sky-500/30" },
  { name: "Social Studies", emoji: "🗺️", description: "History, Geography, Civics and Economics combined", color: "from-amber-500/20 to-yellow-500/20", border: "border-amber-500/30" },
]

export function Subjects() {
  return (
    <section id="subjects" className="py-24 bg-gradient-to-b from-background to-secondary/20 relative overflow-hidden">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16 animate-fade-in">
          <span className="inline-block text-primary text-sm font-semibold uppercase tracking-widest mb-4">
            What We Cover
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Master any{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">
              subject
            </span>
          </h2>
          <p className="text-foreground/60 text-lg max-w-2xl mx-auto">
            From core sciences to languages, get expert AI tutoring across all major subjects in your curriculum.
          </p>
        </div>

        {/* Subjects grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {subjects.map((subject, index) => (
            <div
              key={subject.name}
              className={`rounded-2xl p-5 bg-gradient-to-br ${subject.color} border ${subject.border} hover:scale-105 transition-all duration-300 cursor-default animate-slide-up group`}
              style={{ animationDelay: `${index * 0.07}s`, animationFillMode: "both" }}
            >
              <div className="text-3xl mb-3">{subject.emoji}</div>
              <h3 className="text-foreground font-semibold text-base mb-1">{subject.name}</h3>
              <p className="text-foreground/50 text-xs leading-relaxed">{subject.description}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <p className="text-foreground/50 text-sm mb-4">
            Subjects are aligned to your board and class — you only see what's relevant to you.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors group"
          >
            Get started with your subjects
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  )
}
