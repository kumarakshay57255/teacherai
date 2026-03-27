"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Home, MessageSquare, Map, Settings, LogOut, Globe, PanelLeftClose, PanelLeft } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useLanguage, LANGUAGE_OPTIONS, Language } from "@/lib/i18n/LanguageProvider"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Roadmap", href: "/roadmap", icon: Map },
  { name: "Tutor", href: "/tutor", icon: MessageSquare },
  { name: "Settings", href: "/settings", icon: Settings },
]

interface SidebarProps {
  user: {
    name: string
    className?: string
  }
  collapsed?: boolean
  onToggle?: () => void
}

export function Sidebar({ user, collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { language, setLanguage, t } = useLanguage()

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    localStorage.removeItem("userName")
    localStorage.removeItem("userPhone")
    localStorage.removeItem("userEmail")
    localStorage.removeItem("userSchool")
    localStorage.removeItem("userClass")
    localStorage.removeItem("userRole")
    localStorage.removeItem("adminEmail")
    router.push("/login")
  }

  return (
    <div
      className={`bg-card border-r border-border flex flex-col h-screen transition-all duration-300 ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Toggle button */}
      <div className={`flex ${collapsed ? "justify-center" : "justify-end"} p-2`}>
        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* User Profile */}
      <div className={`border-b border-border ${collapsed ? "p-2" : "p-6 pt-2"}`}>
        <div className="flex flex-col items-center">
          <Avatar className={`${collapsed ? "h-9 w-9" : "h-16 w-16 mb-3"}`}>
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
              {user.name?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <>
              <h3 className="font-semibold text-center">{user.name}</h3>
              {user.className && (
                <p className="text-sm text-muted-foreground text-center">{user.className}</p>
              )}
            </>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className={`flex-1 ${collapsed ? "p-1.5" : "p-4"} space-y-2`}>
        {navigation.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          const translatedName = t(`nav.${item.name.toLowerCase()}`)

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center ${collapsed ? "justify-center px-2 py-3" : "gap-3 px-4 py-3"} rounded-lg transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-accent text-muted-foreground hover:text-foreground"
              }`}
              title={collapsed ? translatedName : undefined}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              {!collapsed && <span>{translatedName}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Language Switcher */}
      {!collapsed && (
        <div className="px-4 pb-2">
          <div className="flex items-center gap-2 px-3 py-2 text-muted-foreground">
            <Globe className="h-4 w-4" />
            <span className="text-xs font-medium">{t("settings.language")}</span>
          </div>
          <div className="flex gap-1 px-3">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setLanguage(opt.value as Language)}
                className={`flex-1 px-2 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  language === opt.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-accent/50 text-muted-foreground hover:bg-accent"
                }`}
              >
                {opt.value === "en" ? "EN" : opt.value === "hi" ? "हि" : "Hi-En"}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Collapsed language: just globe icon */}
      {collapsed && (
        <div className="flex justify-center pb-2">
          <Globe className="h-4 w-4 text-muted-foreground" />
        </div>
      )}

      {/* Logout Button */}
      <div className={`border-t border-border ${collapsed ? "p-1.5" : "p-4"}`}>
        <Button
          variant="ghost"
          className={`w-full text-destructive hover:text-destructive hover:bg-destructive/10 ${
            collapsed ? "justify-center px-2" : "justify-start"
          }`}
          onClick={handleLogout}
          title={collapsed ? t("nav.logout") : undefined}
        >
          <LogOut className={`h-5 w-5 ${collapsed ? "" : "mr-3"}`} />
          {!collapsed && t("nav.logout")}
        </Button>
      </div>
    </div>
  )
}
