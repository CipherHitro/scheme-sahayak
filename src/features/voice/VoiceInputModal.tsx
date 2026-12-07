import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Microphone,
  MicrophoneSlash,
  SpeakerHigh,
  Stop,
  ArrowCounterClockwise,
  X,
  WarningCircle,
  Info,
} from '@phosphor-icons/react'
import { Button } from '../../components/ui/Button'
import { useVoiceInput, type VoiceResult } from '../../hooks/useVoiceInput'
import { stopActiveSpeech, useSpeechSynthesis } from '../../hooks/useSpeechSynthesis'
import { matchTranscriptToOption, parseSpokenAge } from '../../lib/speech'
import type { QuestionOption } from '../../domain/question.defs'
import type { Language } from '../../domain/profile.types'
import { useTranslation } from '../../i18n'

export interface VoiceInputModalProps {
  isOpen: boolean
  onClose: () => void
  questionTitle: string
  options: QuestionOption[]
  onConfirmAnswer: (val: unknown) => void
  language: Language
  mode?: 'options' | 'age'
}

type VoicePhase = 'idle' | 'speaking_prompt' | 'listening' | 'speaking_retry'

function VoiceDialog({
  onClose,
  questionTitle,
  options,
  onConfirmAnswer,
  language,
  mode = 'options',
}: Omit<VoiceInputModalProps, 'isOpen'>) {
  const { t } = useTranslation()
  const {
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  } = useVoiceInput(language)
  const { isSupported: isTtsSupported, speak, stop: stopSpeech } = useSpeechSynthesis(language)

  const [phase, setPhase] = useState<VoicePhase>(() =>
    isTtsSupported ? 'speaking_prompt' : isSupported ? 'listening' : 'idle',
  )
  const [unmatchedTranscript, setUnmatchedTranscript] = useState('')
  const [typedAnswer, setTypedAnswer] = useState('')

  const isActiveRef = useRef(true)
  const retryCountRef = useRef(0)
  const autoConfirmedRef = useRef(false)
  const beginListeningRef = useRef<() => void>(() => {})

  const promptText = useMemo(() => {
    if (options.length > 0 && options.length <= 6) {
      const choices = options
        .map((opt, idx) => `${idx + 1}. ${opt.label[language] ?? opt.label.en}`)
        .join('. ')
      return `${questionTitle}. ${choices}`
    }
    return t('voice.askingQuestion', { question: questionTitle })
  }, [language, options, questionTitle, t])

  const handleRecognitionComplete = useCallback(
    (result: VoiceResult) => {
      if (!isActiveRef.current || autoConfirmedRef.current) return

      const trimmed = result.transcript.trim()
      if (trimmed) {
        const matched = matchTranscriptToOption(trimmed, options, language)
        const spokenAge = mode === 'age' ? parseSpokenAge(trimmed) : undefined

        if (matched || spokenAge !== undefined) {
          autoConfirmedRef.current = true
          stopSpeech()
          onConfirmAnswer(matched ? matched.value : spokenAge)
          return
        }

        setUnmatchedTranscript(trimmed)
        if (retryCountRef.current < 3 && isTtsSupported) {
          retryCountRef.current += 1
          setPhase('speaking_retry')
          speak(t.voice.retryChooseAgain, language, {
            onEnd: () => {
              if (!isActiveRef.current) return
              resetTranscript()
              beginListeningRef.current()
            },
          })
          return
        }

        setPhase('idle')
        return
      }

      if (result.error === 'no-speech' && retryCountRef.current < 2 && isTtsSupported) {
        retryCountRef.current += 1
        setPhase('speaking_retry')
        speak(t.voice.retryNoSpeech, language, {
          onEnd: () => {
            if (!isActiveRef.current) return
            resetTranscript()
            beginListeningRef.current()
          },
        })
        return
      }

      setPhase('idle')
    },
    [isTtsSupported, language, mode, onConfirmAnswer, options, resetTranscript, speak, stopSpeech, t.voice.retryChooseAgain, t.voice.retryNoSpeech],
  )

  const beginListening = useCallback(() => {
    setPhase('listening')
    startListening(handleRecognitionComplete)
  }, [handleRecognitionComplete, startListening])

  useEffect(() => {
    beginListeningRef.current = beginListening
  }, [beginListening])

  // Start conversational loop on mount: ask question aloud -> listen for answer
  useEffect(() => {
    isActiveRef.current = true
    retryCountRef.current = 0
    autoConfirmedRef.current = false

    if (isTtsSupported) {
      speak(promptText, language, {
        onEnd: () => {
          if (!isActiveRef.current) return
          beginListeningRef.current()
        },
      })
    } else {
      startListening(handleRecognitionComplete)
    }

    return () => {
      isActiveRef.current = false
      stopActiveSpeech()
      resetTranscript()
    }
    // Run once per mounted question dialog
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const activeTranscript = transcript || interimTranscript
  const displayUnmatched = (!isListening && (transcript || unmatchedTranscript)) || ''

  const langLabel =
    language === 'gu'
      ? 'ગુજરાતી (gu-IN)'
      : language === 'hi'
      ? 'हिन्दी (hi-IN)'
      : 'English (en-IN)'

  const handleClose = () => {
    isActiveRef.current = false
    stopSpeech()
    resetTranscript()
    onClose()
  }

  const handleManualRetry = () => {
    stopSpeech()
    setUnmatchedTranscript('')
    resetTranscript()
    beginListening()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neel/60 backdrop-blur-[2px]"
    >
      <div className="bg-paper border-[1.5px] border-line rounded-[18px] max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-none">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[8px] bg-neel-soft text-neel text-xs font-semibold">
              <Microphone className="size-3.5" aria-hidden="true" />
              <span>{t.voice.voiceAssistant}</span>
            </div>
            <h2 id="voice-modal-title" className="text-lg font-bold text-neel">
              {t.voice.speakAnswerTitle}
            </h2>
            <p className="text-xs text-ink-2">
              {t.voice.listeningIn.replace('{language}', langLabel)}
            </p>
          </div>
          <button
            type="button"
            aria-label={t.common.close}
            onClick={handleClose}
            className="size-11 rounded-[10px] flex items-center justify-center hover:bg-salt text-ink-2 hover:text-neel cursor-pointer"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Question Context */}
        <div className="p-3 rounded-[10px] bg-salt border border-line/60">
          <p className="text-sm font-semibold text-neel">{questionTitle}</p>
        </div>

        {/* Error States */}
        {!isSupported && (
          <div
            role="alert"
            className="p-4 rounded-[12px] bg-haldi-soft border border-haldi/40 text-xs sm:text-sm font-medium text-haldi-ink space-y-1"
          >
            <div className="flex items-center gap-2 font-bold">
              <MicrophoneSlash className="size-4 shrink-0" aria-hidden="true" />
              <span>{t.voice.unsupportedTitle}</span>
            </div>
            <p>{t.voice.unsupportedNotice}</p>
          </div>
        )}

        {error === 'permission-denied' && (
          <div
            role="alert"
            className="p-4 rounded-[12px] bg-madder-soft border border-madder text-xs sm:text-sm font-medium text-madder space-y-1"
          >
            <div className="flex items-center gap-2 font-bold">
              <WarningCircle className="size-4 shrink-0" weight="fill" aria-hidden="true" />
              <span>{t.voice.permissionDeniedTitle}</span>
            </div>
            <p>{t.voice.permissionDeniedNotice}</p>
          </div>
        )}

        {error === 'no-speech' && phase === 'idle' && (
          <div
            role="alert"
            className="p-3.5 rounded-[12px] bg-salt border border-line text-xs sm:text-sm font-medium text-ink-2 flex items-center gap-2"
          >
            <WarningCircle className="size-4 shrink-0 text-haldi-ink" aria-hidden="true" />
            <span>{t.voice.noSpeechNotice}</span>
          </div>
        )}

        {error === 'no-microphone' && (
          <div
            role="alert"
            className="p-3.5 rounded-[12px] bg-haldi-soft border border-haldi/40 text-xs sm:text-sm font-medium text-haldi-ink flex items-center gap-2"
          >
            <WarningCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{t.voice.microphoneErrorNotice}</span>
          </div>
        )}

        {(error === 'service' || error === 'unknown') && (
          <div
            role="alert"
            className="p-3.5 rounded-[12px] bg-haldi-soft border border-haldi/40 text-xs sm:text-sm font-medium text-haldi-ink flex items-center gap-2"
          >
            <WarningCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{t.voice.serviceErrorNotice}</span>
          </div>
        )}

        {/* Asking question / retry prompt aloud */}
        {(phase === 'speaking_prompt' || phase === 'speaking_retry') && (
          <div className="p-5 rounded-[14px] bg-neel-soft/50 border border-neel/30 flex flex-col items-center justify-center text-center space-y-3">
            <div className="size-12 rounded-full bg-neel text-paper flex items-center justify-center">
              <SpeakerHigh className="size-6" weight="fill" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-neel" role="status">
              {phase === 'speaking_retry' ? t.voice.retryChooseAgain : t.voice.readingQuestionStatus}
            </p>
            {isSupported && (
              <Button
                type="button"
                size="compact"
                variant="secondary"
                icon={<Microphone weight="bold" aria-hidden="true" />}
                onClick={handleManualRetry}
              >
                {t.voice.skipToSpeak}
              </Button>
            )}
          </div>
        )}

        {/* Active Listening Display */}
        {phase === 'listening' && isListening && (
          <div className="p-5 rounded-[14px] bg-salt border-[1.5px] border-mor/40 flex flex-col items-center justify-center text-center space-y-3">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="size-16 rounded-full bg-mor/20 animate-ping absolute motion-reduce:hidden"
              />
              <div className="size-14 rounded-full bg-mor text-paper flex items-center justify-center relative shadow-none">
                <Microphone className="size-7" weight="fill" aria-hidden="true" />
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-sm font-bold text-neel block">
                {t.voice.listening}
              </span>
              <p className="text-xs text-ink-2">
                {t.voice.speakNow}
              </p>
            </div>

            {/* Live Transcript Preview */}
            <div
              aria-live="polite"
              className="min-h-[36px] w-full px-3 py-2 rounded-[8px] bg-paper border border-line text-xs sm:text-sm font-medium text-neel italic"
            >
              {activeTranscript || '...'}
            </div>

            <Button
              type="button"
              size="compact"
              variant="secondary"
              icon={<Stop weight="fill" aria-hidden="true" />}
              onClick={stopListening}
            >
              {t.voice.stopListening}
            </Button>
          </div>
        )}

        {/* Unmatched Transcript Feedback */}
        {displayUnmatched && phase !== 'listening' && (
          <div className="space-y-2 pt-1">
            <div className="p-3.5 rounded-[12px] bg-salt border border-line space-y-1.5">
              <span className="text-xs font-bold text-ink-2 block uppercase tracking-wider">
                {t.voice.youSaid}
              </span>
              <p
                aria-live="polite"
                className="text-sm font-bold text-neel bg-paper p-2.5 rounded-[8px] border border-line"
              >
                &ldquo;{displayUnmatched}&rdquo;
              </p>
            </div>
            <div role="alert" className="p-3 rounded-[10px] bg-haldi-soft border border-haldi/40 text-xs font-medium text-haldi-ink">
              {t.voice.noMatchDesc}
            </div>
          </div>
        )}

        {/* Clickable option chips so user can also tap a choice anytime */}
        {options.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  isActiveRef.current = false
                  autoConfirmedRef.current = true
                  stopSpeech()
                  resetTranscript()
                  onConfirmAnswer(opt.value)
                }}
                className="p-3 rounded-[10px] bg-paper border border-line hover:border-neel text-left text-xs sm:text-sm font-semibold text-neel cursor-pointer transition-colors"
              >
                <span className="text-ink-2 mr-1.5">{idx + 1}.</span>
                {opt.label[language] ?? opt.label.en}
              </button>
            ))}
          </div>
        )}

        {/* Manual retry button when idle */}
        {phase === 'idle' && isSupported && error !== 'permission-denied' && (
          <div className="flex items-center justify-center pt-1">
            <Button
              type="button"
              size="default"
              variant="primary"
              icon={displayUnmatched || error ? <ArrowCounterClockwise aria-hidden="true" /> : <Microphone weight="bold" aria-hidden="true" />}
              onClick={handleManualRetry}
            >
              {displayUnmatched || error ? t.voice.tryAgain : t.voice.startSpeaking}
            </Button>
          </div>
        )}

        {/* Typed / OS dictation fallback for desktop browsers without Web Speech recognition */}
        {phase === 'idle' && (!isSupported || error === 'service' || error === 'no-microphone' || error === 'permission-denied') && (
          <form
            className="flex flex-col sm:flex-row gap-2 pt-1"
            onSubmit={(event) => {
              event.preventDefault()
              const trimmed = typedAnswer.trim()
              if (!trimmed) return
              handleRecognitionComplete({ transcript: trimmed, error: null })
            }}
          >
            <label className="flex-1 text-xs font-semibold text-ink-2 space-y-1">
              <span>{t.voice.typeAnswerLabel}</span>
              <input
                type="text"
                value={typedAnswer}
                onChange={(event) => setTypedAnswer(event.target.value)}
                placeholder={t.voice.typeAnswerPlaceholder}
                className="block w-full min-h-11 rounded-[10px] border border-line bg-paper px-3 text-sm font-normal text-neel placeholder:text-ink-2/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neel"
              />
            </label>
            <Button type="submit" size="compact" variant="secondary" className="sm:self-end min-h-11">
              {t.common.continue}
            </Button>
          </form>
        )}

        {/* Honest Prototype Notice */}
        <div className="p-3 rounded-[10px] bg-salt border border-line/60 flex items-start gap-2 text-[11px] text-ink-2 leading-relaxed">
          <Info className="size-4 text-neel shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t.voice.experimentalNotice}</span>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
          <Button
            type="button"
            size="compact"
            variant="ghost"
            onClick={handleClose}
          >
            {t.common.close}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function VoiceInputModal({ isOpen, ...props }: VoiceInputModalProps) {
  return isOpen ? (
    <VoiceDialog key={`${props.language}:${props.questionTitle}`} {...props} />
  ) : null
}
