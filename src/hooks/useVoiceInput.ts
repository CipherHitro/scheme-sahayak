import { useState, useRef, useCallback, useEffect } from 'react'
import type { Language } from '../domain/profile.types'
import {
  getSpeechLocale,
  isSpeechRecognitionSupported,
  getSpeechRecognitionConstructor,
} from '../lib/speech'

export type VoiceErrorType =
  | 'not-supported'
  | 'permission-denied'
  | 'no-microphone'
  | 'service'
  | 'no-speech'
  | 'aborted'
  | 'unknown'

export interface VoiceResult {
  transcript: string
  error: VoiceErrorType | null
}

export interface UseVoiceInputReturn {
  isSupported: boolean
  isListening: boolean
  transcript: string
  interimTranscript: string
  error: VoiceErrorType | null
  startListening: (onComplete?: (result: VoiceResult) => void) => void
  stopListening: () => void
  resetTranscript: () => void
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function detachAndAbort(recognition: any) {
  if (!recognition) return
  recognition.onstart = null
  recognition.onresult = null
  recognition.onerror = null
  recognition.onend = null
  try {
    recognition.abort()
  } catch {
    // Safe ignore
  }
}

export function useVoiceInput(language: Language = 'en'): UseVoiceInputReturn {
  const isSupported = isSpeechRecognitionSupported()
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [error, setError] = useState<VoiceErrorType | null>(null)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null)
  const sessionRef = useRef(0)
  const finalRef = useRef('')
  const interimRef = useRef('')
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const onCompleteRef = useRef<((result: VoiceResult) => void) | undefined>(undefined)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== undefined) {
      clearTimeout(timerRef.current)
      timerRef.current = undefined
    }
  }, [])

  const stopListening = useCallback(() => {
    clearTimer()
    const current = recognitionRef.current
    if (current) {
      try {
        current.stop()
      } catch {
        setIsListening(false)
        return
      }
      // Safety timeout if browser never fires onend after stop()
      timerRef.current = setTimeout(() => {
        if (recognitionRef.current === current) {
          const captured = finalRef.current || interimRef.current
          if (!finalRef.current && interimRef.current) {
            finalRef.current = interimRef.current
            setTranscript(captured)
          }
          setInterimTranscript('')
          setIsListening(false)
          detachAndAbort(current)
          recognitionRef.current = null
          const cb = onCompleteRef.current
          onCompleteRef.current = undefined
          cb?.({ transcript: captured, error: captured ? null : 'no-speech' })
        }
      }, 1500)
    } else {
      setIsListening(false)
    }
  }, [clearTimer])

  const resetTranscript = useCallback(() => {
    clearTimer()
    sessionRef.current += 1
    onCompleteRef.current = undefined
    detachAndAbort(recognitionRef.current)
    recognitionRef.current = null
    finalRef.current = ''
    interimRef.current = ''
    setIsListening(false)
    setTranscript('')
    setInterimTranscript('')
    setError(null)
  }, [clearTimer])

  const startListening = useCallback(
    (onComplete?: (result: VoiceResult) => void) => {
      clearTimer()
      detachAndAbort(recognitionRef.current)
      recognitionRef.current = null

      const sessionId = sessionRef.current + 1
      sessionRef.current = sessionId
      onCompleteRef.current = onComplete
      finalRef.current = ''
      interimRef.current = ''
      setTranscript('')
      setInterimTranscript('')
      setError(null)

      if (!isSupported) {
        setError('not-supported')
        const cb = onCompleteRef.current
        onCompleteRef.current = undefined
        cb?.({ transcript: '', error: 'not-supported' })
        return
      }

      const SpeechRec = getSpeechRecognitionConstructor()
      if (!SpeechRec) {
        setError('not-supported')
        const cb = onCompleteRef.current
        onCompleteRef.current = undefined
        cb?.({ transcript: '', error: 'not-supported' })
        return
      }

      try {
        const recognition = new SpeechRec()
        recognition.lang = getSpeechLocale(language)
        recognition.continuous = false
        recognition.interimResults = true
        recognition.maxAlternatives = 1

        // Watchdog if desktop SpeechRecognition stalls before onstart
        timerRef.current = setTimeout(() => {
          if (sessionRef.current !== sessionId) return
          detachAndAbort(recognition)
          if (recognitionRef.current === recognition) recognitionRef.current = null
          setError('service')
          setIsListening(false)
          const cb = onCompleteRef.current
          onCompleteRef.current = undefined
          cb?.({ transcript: '', error: 'service' })
        }, 8000)

        recognition.onstart = () => {
          if (sessionRef.current !== sessionId) return
          clearTimer()
          setIsListening(true)
          setError(null)
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onresult = (event: any) => {
          if (sessionRef.current !== sessionId) return
          let currentFinal = ''
          let currentInterim = ''

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const item = event.results[i]
            if (item.isFinal) {
              currentFinal += item[0].transcript
            } else {
              currentInterim += item[0].transcript
            }
          }

          if (currentFinal) {
            finalRef.current = (finalRef.current ? `${finalRef.current} ${currentFinal}` : currentFinal).trim()
            setTranscript(finalRef.current)
          }
          interimRef.current = currentInterim.trim()
          setInterimTranscript(interimRef.current)
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onerror = (event: any) => {
          if (sessionRef.current !== sessionId) return
          clearTimer()
          const err = event.error
          let mappedError: VoiceErrorType = 'unknown'
          if (err === 'not-allowed') {
            mappedError = 'permission-denied'
          } else if (err === 'audio-capture') {
            mappedError = 'no-microphone'
          } else if (err === 'service-not-allowed' || err === 'network' || err === 'language-not-supported') {
            mappedError = 'service'
          } else if (err === 'no-speech') {
            mappedError = 'no-speech'
          } else if (err === 'aborted') {
            mappedError = 'aborted'
          }
          setError(mappedError)
          setIsListening(false)
          detachAndAbort(recognition)
          recognitionRef.current = null
          const cb = onCompleteRef.current
          onCompleteRef.current = undefined
          cb?.({ transcript: '', error: mappedError })
        }

        recognition.onend = () => {
          if (sessionRef.current !== sessionId) return
          clearTimer()
          const captured = finalRef.current || interimRef.current
          if (!finalRef.current && interimRef.current) {
            finalRef.current = interimRef.current
            setTranscript(captured)
          }
          setInterimTranscript('')
          setIsListening(false)
          recognitionRef.current = null
          const cb = onCompleteRef.current
          onCompleteRef.current = undefined
          cb?.({ transcript: captured, error: null })
        }

        recognitionRef.current = recognition
        recognition.start()
      } catch {
        if (sessionRef.current !== sessionId) return
        clearTimer()
        setError('unknown')
        setIsListening(false)
        const cb = onCompleteRef.current
        onCompleteRef.current = undefined
        cb?.({ transcript: '', error: 'unknown' })
      }
    },
    [clearTimer, isSupported, language],
  )

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimer()
      sessionRef.current += 1
      detachAndAbort(recognitionRef.current)
      recognitionRef.current = null
    }
  }, [clearTimer])

  return {
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  }
}
