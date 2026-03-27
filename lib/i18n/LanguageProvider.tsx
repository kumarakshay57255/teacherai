"use client"

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react"
import en from "./en.json"
import hi from "./hi.json"
import hinglish from "./hinglish.json"

export type Language = "en" | "hi" | "hinglish"

const translations: Record<Language, Record<string, unknown>> = { en, hi, hinglish }

export const LANGUAGE_OPTIONS: { value: Language; label: string; nativeLabel: string; flag: string }[] = [
  { value: "en", label: "English", nativeLabel: "English", flag: "🇬🇧" },
  { value: "hi", label: "Hindi", nativeLabel: "हिंदी", flag: "🇮🇳" },
  { value: "hinglish", label: "Hinglish", nativeLabel: "Hinglish", flag: "🇮🇳" },
]

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key: string) => key,
})

function getNestedValue(obj: Record<string, unknown>, path: string): string {
  const keys = path.split(".")
  let current: unknown = obj
  for (const key of keys) {
    if (current && typeof current === "object" && key in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[key]
    } else {
      return path // fallback to key
    }
  }
  return typeof current === "string" ? current : path
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en")

  useEffect(() => {
    const saved = localStorage.getItem("language") as Language | null
    if (saved && translations[saved]) {
      setLanguageState(saved)
    }
  }, [])

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem("language", lang)
  }, [])

  const t = useCallback(
    (key: string): string => {
      const result = getNestedValue(translations[language], key)
      if (result === key) {
        // Fallback to English
        return getNestedValue(translations.en, key)
      }
      return result
    },
    [language]
  )

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useTranslation() {
  return useContext(LanguageContext)
}

export function useLanguage() {
  return useContext(LanguageContext)
}
