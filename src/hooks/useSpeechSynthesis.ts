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

const NATURAL_VOICE_PATTERN =
  /\b(google|microsoft|natural|neural|samantha|lekha|rishi|neerja|swara|madhur|kalpana|heera|veena|daniel|karen|moira|ravi)\b/i
const LINUX_ESPEAK_PATTERN =
  /\bespeak\b|\+|^english\s*\((?:caribbean|great britain|america|scotland|lancaster|west midlands|received pronunciation)\)$|^(?:hindi|gujarati)$/i

function isLinuxDesktop(): boolean {
  if (typeof navigator === 'undefined') return false
  const info = `${navigator.platform ?? ''} ${navigator.userAgent ?? ''}`
  return /linux/i.test(info) && !/android/i.test(info)
}

/**
 * Selects the best installed voice for `language`.
 * Preserves native mobile OS voices and prefers Google/natural voices over
 * choppy Linux speech-dispatcher eSpeak voices when available.
 */
export function selectPreferredVoice(
  voices: readonly SpeechSynthesisVoice[],
  language: Language,
  linuxDesktop = isLinuxDesktop(),
): SpeechSynthesisVoice | undefined {
  const locale = getSpeechLocale(language).toLowerCase()
  const matching = voices.filter(
    (voice) => voice.lang.toLowerCase().split(/[-_]/)[0] === language,
  )
  if (matching.length === 0) return undefined

  const preferredLocales = language === 'en' ? [locale, 'en-gb', 'en-us'] : [locale]
  const scoreVoice = (voice: SpeechSynthesisVoice): number => {
    const lang = voice.lang.toLowerCase()
    const localeIdx = preferredLocales.indexOf(lang)
    const localeScore = localeIdx >= 0 ? (preferredLocales.length - localeIdx) * 10 : 0
    const isLinuxEspeak =
      linuxDesktop &&
      voice.localService &&
      !NATURAL_VOICE_PATTERN.test(voice.name) &&
      (/espeak/i.test(voice.voiceURI ?? '') || LINUX_ESPEAK_PATTERN.test(voice.name.trim()))

    const qualityScore = NATURAL_VOICE_PATTERN.test(voice.name)
      ? 100
      : isLinuxEspeak
      ? -50
      : voice.localService
      ? 60
      : 20
    return qualityScore + localeScore
  }

  return [...matching].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0]
}

let activeStopCallback: (() => void) | null = null

export function stopActiveSpeech() {
  activeStopCallback?.()
  activeStopCallback = null
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel()
      }
    } catch {
      // Safe ignore
    }
  }
}

export function useSpeechSynthesis(defaultLanguage: Language = 'en'): UseSpeechSynthesisReturn {
  const isSupported = isSpeechSynthesisSupported()
  const [isSpeaking, setIsSpeaking] = useState(false)
  const sessionRef = useRef(0)
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const clearTimers = useCallback(() => {
    if (timerRef.current !== undefined) {
      clearTimeout(timerRef.current)
      timerRef.current = undefined
    }
  }, [])

  const clearOwnSession = useCallback(() => {
    clearTimers()
    sessionRef.current += 1
    activeUtteranceRef.current = null
    setIsSpeaking(false)
  }, [clearTimers])

  // Warm up browser voice list early so getVoices() is populated synchronously on click
  useEffect(() => {
    if (!isSupported || typeof window === 'undefined') return
    const synth = window.speechSynthesis
    try {
      synth.getVoices?.()
    } catch {
      // Safe ignore
    }
    const handleVoicesChanged = () => {
      try {
        synth.getVoices?.()
      } catch {
        // Safe ignore
      }
    }
    synth.addEventListener?.('voiceschanged', handleVoicesChanged)
    return () => {
      synth.removeEventListener?.('voiceschanged', handleVoicesChanged)
    }
  }, [isSupported])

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

      const synth = window.speechSynthesis
      const wasActive = Boolean(synth.speaking || synth.pending)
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
      const preferredVoice = selectPreferredVoice(synth.getVoices?.() ?? [], lang)
      setIsSpeaking(true)

      const finishSession = (notifyEnd: boolean) => {
        clearTimers()
        activeUtteranceRef.current = null
        setIsSpeaking(false)
        if (activeStopCallback === clearOwnSession) activeStopCallback = null
        if (notifyEnd) options?.onEnd?.()
      }

      const speakChunk = (index: number) => {
        if (sessionRef.current !== sessionId) return
        if (index >= chunks.length) {
          finishSession(true)
          return
        }

        try {
          const utterance = new SpeechSynthesisUtterance(chunks[index])
          utterance.lang = locale
          if (preferredVoice) {
            utterance.voice = preferredVoice
            utterance.lang = preferredVoice.lang || locale
          }

          // Hold strong reference so desktop Chrome V8 does not GC the utterance before onend
          activeUtteranceRef.current = utterance

          clearTimers()
          timerRef.current = setTimeout(() => {
            if (sessionRef.current !== sessionId) return
            try {
              if (synth.speaking || synth.pending) synth.cancel()
            } catch {
              // Safe ignore
            }
            finishSession(true)
          }, 3000)

          utterance.onstart = () => {
            if (sessionRef.current !== sessionId) return
            clearTimers()
            timerRef.current = setTimeout(() => {
              if (sessionRef.current !== sessionId) return
              try {
                if (synth.speaking || synth.pending) synth.cancel()
              } catch {
                // Safe ignore
              }
              finishSession(true)
            }, 20000)
          }

          utterance.onend = () => {
            if (sessionRef.current !== sessionId) return
            clearTimers()
            activeUtteranceRef.current = null
            speakChunk(index + 1)
          }

          utterance.onerror = () => {
            if (sessionRef.current !== sessionId) return
            finishSession(true)
          }

          synth.speak(utterance)
        } catch {
          if (sessionRef.current !== sessionId) return
          finishSession(true)
        }
      }

      if (wasActive) {
        // Desktop Chrome/Linux drops speak() called on the exact same tick after cancel()
        timerRef.current = setTimeout(() => speakChunk(0), 60)
      } else {
        speakChunk(0)
      }
    },
    [clearOwnSession, clearTimers, defaultLanguage, isSupported],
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
