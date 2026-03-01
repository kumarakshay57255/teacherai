"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Target, Lightbulb, Users, ArrowRight } from "lucide-react"

const values = [
  {
    icon: Target,
    title: "Our Mission",
    description: "To make quality education accessible to every student in India by combining the power of AI with curriculum-aligned content — breaking barriers of geography, cost, and time.",
    color: "from-primary to-violet-600",
  },
  {
    icon: Lightbulb,
    title: "Our Vision",
    description: "A future where every student has access to a world-class personal tutor in their pocket. We believe personalised AI tutoring can transform how the next generation of Indians learn.",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: Users,
    title: "Built for Students",
    description: "Designed with Indian students in mind — supporting multiple boards (CBSE, ICSE, State), multiple languages, and covering all classes from 6th to 12th standard.",
    color: "from-emerald-500 to-teal-500",
  },
]

const stats = [
  { value: "12+", label: "Subjects Covered" },
  { value: "24/7", label: "Always Available" },
  { value: "100%", label: "Curriculum Aligned" },
  { value: "AI", label: "Powered Learning" },
]

export function About() {
  return (
    <section id="about" className="py-24 bg-background relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Section header */}
        <div className="text-center mb-16 animate-fade-in">
          <span className="inline-block text-primary text-sm font-semibold uppercase tracking-widest mb-4">
            About Us
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Reimagining{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">
              education
            </span>{" "}
            in India
          </h2>
          <p className="text-foreground/60 text-lg max-w-2xl mx-auto">
            Teacher AI was built to solve a simple problem — not every student has access to a great teacher. We're changing that with AI.
          </p>
        </div>

        {/* Values grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {values.map((value, index) => {
            const Icon = value.icon
            return (
              <div
                key={value.title}
                className="glass-card rounded-2xl p-8 text-center group animate-slide-up"
                style={{ animationDelay: `${index * 0.15}s`, animationFillMode: "both" }}
              >
                <div
                  className={`w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br ${value.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{value.title}</h3>
                <p className="text-foreground/60 text-sm leading-relaxed">{value.description}</p>
              </div>
            )
          })}
        </div>

        {/* Stats banner */}
        <div className="rounded-2xl bg-gradient-to-br from-primary/10 to-purple-600/10 border border-primary/20 p-10 mb-16 animate-fade-in">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400 mb-1">
                  {stat.value}
                </div>
                <div className="text-foreground/60 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center animate-slide-up animation-delay-2">
          <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            Ready to start learning?
          </h3>
          <p className="text-foreground/60 mb-8 max-w-md mx-auto">
            Join thousands of students already learning smarter with Teacher AI. It's free to get started.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="bg-primary hover:bg-primary/90 px-8 py-6 text-base group">
                Create Free Account
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-primary/30 hover:border-primary px-8 py-6 text-base">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
