import { Header } from "@/components/landing/Header"
import { Hero } from "@/components/landing/Hero"
import { Features } from "@/components/landing/Features"
import { Subjects } from "@/components/landing/Subjects"
import { About } from "@/components/landing/About"

export default function Home() {
  return (
    <main className="relative">
      <Header />
      <Hero />
      <Features />
      <Subjects />
      <About />
    </main>
  )
}
