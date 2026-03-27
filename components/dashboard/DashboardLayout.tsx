"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "./Sidebar"

interface User {
  id: string
  name: string
  mobile?: string
  boardId?: string
  classId?: string
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState({
    name: "User",
    className: "",
  })
  const [loading, setLoading] = useState(true)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("sidebarCollapsed") === "true"
    }
    return false
  })

  useEffect(() => {
    const token = localStorage.getItem("token")
    const userDataStr = localStorage.getItem("user")

    if (!token || !userDataStr) {
      router.push("/login")
      return
    }

    try {
      const userData: User = JSON.parse(userDataStr)
      setUser({
        name: userData.name || "User",
        className: "",
      })
    } catch {
      router.push("/login")
      return
    }

    setLoading(false)
  }, [router])

  const handleToggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      localStorage.setItem("sidebarCollapsed", String(next))
      return next
    })
  }

  if (loading) {
    return (
      <div className="flex h-screen bg-background items-center justify-center">
        <div className="text-foreground/60">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar user={user} collapsed={sidebarCollapsed} onToggle={handleToggleSidebar} />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
