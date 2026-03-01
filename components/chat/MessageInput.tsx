"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Mic, MicOff, Send } from "lucide-react"

interface MessageInputProps {
  onSend: (message: string) => void
  disabled: boolean
}

// Type definitions for Web Speech API
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
  resultIndex: number
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
  message: string
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition
    webkitSpeechRecognition: new () => SpeechRecognition
  }
}

const SILENCE_TIMEOUT_MS = 3000 // 5 seconds of silence before auto-stop

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [message, setMessage] = useState("")
  const [isListening, setIsListening] = useState(false)
  const [isSupported, setIsSupported] = useState(true)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Check if browser supports Speech Recognition
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (!SpeechRecognition) {
        setIsSupported(false)
        return
      }

      const recognition = new SpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = "en-IN" // English (India)

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = ""
        let interimTranscript = ""

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript
          } else {
            interimTranscript += transcript
          }
        }

        // Update message with final + interim results
        if (finalTranscript) {
          setMessage((prev) => prev + finalTranscript)
        }

        // Reset silence timeout whenever speech is detected
        if (silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current)
        }
        silenceTimeoutRef.current = setTimeout(() => {
          if (recognitionRef.current) {
            recognitionRef.current.stop()
          }
        }, SILENCE_TIMEOUT_MS)
      }

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error("Speech recognition error:", event.error)
        setIsListening(false)
        if (silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current)
          silenceTimeoutRef.current = null
        }
      }

      recognition.onend = () => {
        setIsListening(false)
        if (silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current)
          silenceTimeoutRef.current = null
        }
      }

      recognitionRef.current = recognition
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort()
      }
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current)
      }
    }
  }, [])

  const toggleListening = () => {
    if (!recognitionRef.current || !isSupported) return

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current)
        silenceTimeoutRef.current = null
      }
    } else {
      try {
        recognitionRef.current.start()
        setIsListening(true)
        // Start initial silence timeout in case user doesn't speak
        silenceTimeoutRef.current = setTimeout(() => {
          if (recognitionRef.current) {
            recognitionRef.current.stop()
          }
        }, SILENCE_TIMEOUT_MS)
      } catch (error) {
        console.error("Failed to start speech recognition:", error)
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (message.trim() && !disabled) {
      // Stop listening if we're submitting
      if (isListening && recognitionRef.current) {
        recognitionRef.current.stop()
        setIsListening(false)
      }
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current)
        silenceTimeoutRef.current = null
      }
      onSend(message)
      setMessage("")
    }
  }

  return (
    <div className="p-4 border-t border-border glass">
      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="flex-1 relative">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={isListening ? "Listening..." : "Ask your question..."}
            disabled={disabled}
            className="w-full pr-4 py-6 rounded-xl bg-secondary/50 border-secondary focus:border-primary/50 focus:ring-primary/20 text-[15px] placeholder:text-foreground/40"
          />
          {isListening && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <div className="w-1.5 h-4 bg-green-500 rounded-full sound-wave-bar" />
              <div className="w-1.5 h-4 bg-green-500 rounded-full sound-wave-bar" />
              <div className="w-1.5 h-4 bg-green-500 rounded-full sound-wave-bar" />
            </div>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className={`h-12 w-12 rounded-xl transition-all duration-200 ${
            isListening
              ? "bg-green-600 hover:bg-green-700 border-green-600 text-white"
              : "bg-secondary/50 border-secondary hover:border-primary/50 hover:bg-secondary"
          }`}
          onClick={toggleListening}
          disabled={disabled || !isSupported}
          title={!isSupported ? "Speech recognition not supported in this browser" : isListening ? "Stop listening" : "Start voice input"}
        >
          {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </Button>
        <Button
          type="submit"
          disabled={disabled || !message.trim()}
          size="icon"
          className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 transition-all duration-200 shadow-lg shadow-primary/20"
        >
          <Send className="h-5 w-5" />
        </Button>
      </form>
      {!isSupported && (
        <p className="text-xs text-foreground/50 mt-2 text-center">
          Speech recognition is not supported in your browser. Try Chrome or Edge.
        </p>
      )}
    </div>
  )
}
