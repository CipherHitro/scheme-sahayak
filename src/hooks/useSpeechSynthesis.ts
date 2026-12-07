import { useState, useCallback, useEffect, useRef } from 'react'
import type { Language } from '../domain/profile.types'
import { isSpeechSynthesisSupported, getSpeechLocale } from '../lib/speech'
import { splitSpeechText } from '../lib/page-speech'

export interface SpeakOptions {
  onEnd?: () => void
}

export interface UseSpeechSynthesisReturn {
  isSupported: boolean
  isSpeaking: boolean
  speak: (text: string, lang?: Language, options?: SpeakOptions) => void
  stop: () => void
}

let activeStopCallback: (() => void) | null = null

export function stopActiveSpeech() {
  activeStopCallback?.()
  activeStopCallback = null
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      // Safe ignore
    }
  }
}

export function useSpeechSynthesis(defaultLanguage: Language = 'en'): UseSpeechSynthesisReturn {
  const isSupported = isSpeechSynthesisSupported()
  const [isSpeaking, setIsSpeaking] = useState(false)
  const sessionRef = useRef(0)

  const clearOwnSession = useCallback(() => {
    sessionRef.current += 1
    setIsSpeaking(false)
  }, [])

  const stop = useCallback(() => {
    clearOwnSession()
    if (activeStopCallback === clearOwnSession) {
      activeStopCallback = null
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // Safe ignore
      }
    }
  }, [clearOwnSession])

  const speak = useCallback(
    (text: string, lang: Language = defaultLanguage, options?: SpeakOptions) => {
      if (!isSupported || !text.trim() || typeof window === 'undefined') {
        options?.onEnd?.()
        return
      }

      stopActiveSpeech()

      const sessionId = sessionRef.current + 1
      sessionRef.current = sessionId
      activeStopCallback = clearOwnSession

      const chunks = splitSpeechText(text, 180)
      if (chunks.length === 0) {
        if (activeStopCallback === clearOwnSession) activeStopCallback = null
        options?.onEnd?.()
        return
      }

      const locale = getSpeechLocale(lang)
      setIsSpeaking(true)

      const speakChunk = (index: number) => {
        if (sessionRef.current !== sessionId) return
        if (index >= chunks.length) {
          setIsSpeaking(false)
          if (activeStopCallback === clearOwnSession) activeStopCallback = null
          options?.onEnd?.()
          return
        }

        try {
          const utterance = new SpeechSynthesisUtterance(chunks[index])
          utterance.lang = locale

          utterance.onend = () => {
            if (sessionRef.current !== sessionId) return
            speakChunk(index + 1)
          }

          utterance.onerror = () => {
            if (sessionRef.current !== sessionId) return
            setIsSpeaking(false)
            if (activeStopCallback === clearOwnSession) activeStopCallback = null
            options?.onEnd?.()
          }

          window.speechSynthesis.speak(utterance)
        } catch {
          if (sessionRef.current !== sessionId) return
          setIsSpeaking(false)
          if (activeStopCallback === clearOwnSession) activeStopCallback = null
          options?.onEnd?.()
        }
      }

      speakChunk(0)
    },
    [clearOwnSession, defaultLanguage, isSupported],
  )

  // Stop active playback when language changes or component unmounts
  useEffect(() => {
    return () => {
      stop()
    }
  }, [defaultLanguage, stop])

  return {
    isSupported,
    isSpeaking,
    speak,
    stop,
  }
}
