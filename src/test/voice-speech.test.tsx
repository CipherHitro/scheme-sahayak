import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { act, render, screen, fireEvent } from '@testing-library/react'
import {
  getSpeechLocale,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  matchTranscriptToOption,
  parseSpokenAge,
} from '../lib/speech'
import { buildSchemeSpeechText, joinSpeechLines, splitSpeechText, visiblePageText } from '../lib/page-speech'
import { SCHEMES_DATASET } from '../data/schemes'
import { AppShell } from '../components/layout/AppShell'
import { PageListen } from '../components/layout/PageListen'
import { selectPreferredVoice } from '../hooks/useSpeechSynthesis'
import { VoiceInputModal } from '../features/voice/VoiceInputModal'
import { JourneyProvider } from '../app/JourneyContext'
import type { QuestionOption } from '../domain/question.defs'

describe('Phase 13: Voice Enhancement & Web Speech APIs', () => {
  describe('Locale Mapping (BUILD_GUIDE.md 545)', () => {
    it('maps gu to gu-IN', () => {
      expect(getSpeechLocale('gu')).toBe('gu-IN')
    })

    it('maps hi to hi-IN', () => {
      expect(getSpeechLocale('hi')).toBe('hi-IN')
    })

    it('maps en to en-IN', () => {
      expect(getSpeechLocale('en')).toBe('en-IN')
    })

    it('falls back safely to en-IN for unknown or undefined language', () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expect(getSpeechLocale(undefined as any)).toBe('en-IN')
    })
  })

  describe('Feature Detection', () => {
    it('detects SpeechRecognition support gracefully in test environment', () => {
      // In JSDOM by default SpeechRecognition is not defined
      const supported = isSpeechRecognitionSupported()
      expect(typeof supported).toBe('boolean')
    })

    it('detects SpeechSynthesis support gracefully in test environment', () => {
      const supported = isSpeechSynthesisSupported()
      expect(typeof supported).toBe('boolean')
    })
  })

  describe('Transcript to Option Matching', () => {
    const booleanOptions: QuestionOption[] = [
      {
        value: true,
        label: {
          en: 'Yes, permanent resident of Gujarat',
          gu: 'હા, હું ગુજરાતનો કાયમી નિવાસી છું',
          hi: 'हाँ, मैं गुजरात का स्थायी निवासी हूँ',
        },
      },
      {
        value: false,
        label: {
          en: 'No, residing elsewhere',
          gu: 'ના, અન્ય રાજ્યમાં રહું છું',
          hi: 'नहीं, अन्य राज्य में रहता हूँ',
        },
      },
    ]

    const categoryOptions: QuestionOption[] = [
      {
        value: 'farmer',
        label: {
          en: 'Farmer / Agricultural worker',
          gu: 'ખેડૂત / કૃષિ શ્રમિક',
          hi: 'किसान / कृषि श्रमिक',
        },
      },
      {
        value: 'student',
        label: {
          en: 'Student pursuing higher education',
          gu: 'વિદ્યાર્થી (ઉચ્ચ શિક્ષણ)',
          hi: 'विद्यार्थी (उच्च शिक्षा)',
        },
      },
      {
        value: 'senior',
        label: {
          en: 'Senior Citizen (60+ years)',
          gu: 'વરિષ્ઠ નાગરિક (૬૦+ વર્ષ)',
          hi: 'वरिष्ठ नागरिक (60+ वर्ष)',
        },
      },
    ]

    it('matches Gujarati affirmation "હા" to true option', () => {
      const matched = matchTranscriptToOption('હા', booleanOptions, 'gu')
      expect(matched).not.toBeNull()
      expect(matched?.value).toBe(true)
    })

    it('matches English affirmation "yes" to true option', () => {
      const matched = matchTranscriptToOption('yes, I am resident', booleanOptions, 'en')
      expect(matched).not.toBeNull()
      expect(matched?.value).toBe(true)
    })

    it('matches Hindi affirmation "हाँ" to true option', () => {
      const matched = matchTranscriptToOption('हाँ जी', booleanOptions, 'hi')
      expect(matched).not.toBeNull()
      expect(matched?.value).toBe(true)
    })

    it('matches Gujarati negation "ના" to false option', () => {
      const matched = matchTranscriptToOption('ના નથી', booleanOptions, 'gu')
      expect(matched).not.toBeNull()
      expect(matched?.value).toBe(false)
    })

    it('matches English negation "no" to false option', () => {
      const matched = matchTranscriptToOption('no', booleanOptions, 'en')
      expect(matched).not.toBeNull()
      expect(matched?.value).toBe(false)
    })

    it('matches Hindi negation "नहीं" to false option', () => {
      const matched = matchTranscriptToOption('नहीं', booleanOptions, 'hi')
      expect(matched).not.toBeNull()
      expect(matched?.value).toBe(false)
    })

    it('matches category "farmer" / "ખેડૂત"', () => {
      const matchedGu = matchTranscriptToOption('હું ખેડૂત છું', categoryOptions, 'gu')
      expect(matchedGu?.value).toBe('farmer')

      const matchedEn = matchTranscriptToOption('I am a farmer', categoryOptions, 'en')
      expect(matchedEn?.value).toBe('farmer')
    })

    it('matches numbered choices, "I don\'t know" safely, and spoken ages', () => {
      expect(matchTranscriptToOption('option 2', categoryOptions, 'en')?.value).toBe('student')
      expect(matchTranscriptToOption('વિકલ્પ ત્રણ', categoryOptions, 'gu')?.value).toBe('senior')
      expect(matchTranscriptToOption('विकल्प दो', categoryOptions, 'hi')?.value).toBe('student')

      const withUnknown: QuestionOption[] = [
        ...booleanOptions,
        { value: 'unknown', label: { en: "I don't know", gu: 'મને ખબર નથી', hi: 'मुझे जानकारी नहीं है' } },
      ]
      expect(matchTranscriptToOption("I don't know", withUnknown, 'en')?.value).toBe('unknown')
      expect(parseSpokenAge('I am 24 years old')).toBe(24)
      expect(parseSpokenAge('મારી ઉંમર ૬૯ વર્ષ છે')).toBe(69)
      expect(parseSpokenAge('150')).toBeUndefined()
    })

    it('returns null on empty string or unrecognized transcript', () => {
      expect(matchTranscriptToOption('', booleanOptions, 'en')).toBeNull()
      expect(matchTranscriptToOption('random gibberish 12345', booleanOptions, 'en')).toBeNull()
    })
  })

  describe('VoiceInputModal Component', () => {
    const mockOptions: QuestionOption[] = [
      {
        value: true,
        label: {
          en: 'Yes, permanent resident',
          gu: 'હા, કાયમી નિવાસી',
          hi: 'हाँ, स्थायी निवासी',
        },
      },
      {
        value: false,
        label: {
          en: 'No',
          gu: 'ના',
          hi: 'नहीं',
        },
      },
    ]

    beforeEach(() => {
      vi.clearAllMocks()
    })

    it('renders modal dialog with question context and honest notice', () => {
      render(
        <JourneyProvider>
          <VoiceInputModal
            isOpen={true}
            onClose={vi.fn()}
            questionTitle="Are you a resident of Gujarat?"
            options={mockOptions}
            onConfirmAnswer={vi.fn()}
            language="en"
          />
        </JourneyProvider>
      )

      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(screen.getByText('Are you a resident of Gujarat?')).toBeInTheDocument()
      expect(screen.getAllByText(/Web Speech Prototype|વેબ સ્પીચ/i).length).toBeGreaterThanOrEqual(1)
    })

    it('calls onClose when close button is clicked', () => {
      const handleClose = vi.fn()
      render(
        <JourneyProvider>
          <VoiceInputModal
            isOpen={true}
            onClose={handleClose}
            questionTitle="Are you a resident of Gujarat?"
            options={mockOptions}
            onConfirmAnswer={vi.fn()}
            language="en"
          />
        </JourneyProvider>
      )

      const closeBtns = screen.getAllByRole('button', { name: /Close|બંધ કરો/i })
      fireEvent.click(closeBtns[0])
      expect(handleClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('Page & Scheme Read-Aloud', () => {
    const originalSpeechSynthesis = window.speechSynthesis
    const originalUtterance = window.SpeechSynthesisUtterance

    afterEach(() => {
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        writable: true,
        value: originalSpeechSynthesis,
      })
      Object.defineProperty(window, 'SpeechSynthesisUtterance', {
        configurable: true,
        writable: true,
        value: originalUtterance,
      })
      if (!originalSpeechSynthesis) {
        delete (window as unknown as Record<string, unknown>).speechSynthesis
      }
      if (!originalUtterance) {
        delete (window as unknown as Record<string, unknown>).SpeechSynthesisUtterance
      }
    })

    it('splits long text into bounded chunks and extracts visible page text cleanly', () => {
      const longText = `${'A'.repeat(120)}. ${'B'.repeat(120)}.`
      const chunks = splitSpeechText(longText, 180)
      expect(chunks).toHaveLength(2)
      expect(chunks.every((c) => c.length <= 180)).toBe(true)

      render(
        <main>
          <h1>Welcome</h1>
          <p hidden>Hidden</p>
          <button data-no-read>Listen</button>
          <details>
            <summary>Documents</summary>
            <p>Inside collapsed details</p>
          </details>
          <p>Check eligibility</p>
        </main>,
      )
      const lines = visiblePageText(screen.getByRole('main'))
      expect(lines).toEqual(['Welcome', 'Documents', 'Check eligibility'])
      expect(joinSpeechLines(lines)).toBe('Welcome. Documents. Check eligibility.')
    })

    it('builds localized scheme speech text in English, Gujarati, and Hindi', () => {
      const scheme = SCHEMES_DATASET[0]
      expect(buildSchemeSpeechText(scheme, 'en')).toContain(scheme.name.en)
      expect(buildSchemeSpeechText(scheme, 'gu')).toContain(scheme.name.gu)
      expect(buildSchemeSpeechText(scheme, 'hi')).toContain(scheme.name.hi)
    })

    it('renders Listen to this page button inside AppShell and speaks in active language', () => {
      const spoken: { text: string; lang: string }[] = []
      const speakMock = vi.fn((utt: { text: string; lang: string; onend?: () => void }) => {
        spoken.push({ text: utt.text, lang: utt.lang })
      })
      const cancelMock = vi.fn()

      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        writable: true,
        value: { speak: speakMock, cancel: cancelMock },
      })
      Object.defineProperty(window, 'SpeechSynthesisUtterance', {
        configurable: true,
        writable: true,
        value: class MockUtterance {
          text: string
          lang = ''
          onend: (() => void) | null = null
          onerror: (() => void) | null = null
          constructor(text: string) {
            this.text = text
          }
        },
      })

      render(
        <JourneyProvider>
          <AppShell>
            <h1>Track Gujarat Government Schemes</h1>
            <p>Find eligible schemes for your household.</p>
            <PageListen />
          </AppShell>
        </JourneyProvider>,
      )

      const listenBtns = screen.getAllByRole('button', { name: /Listen to this page/i })
      expect(listenBtns).toHaveLength(1)
      fireEvent.click(listenBtns[0])

      expect(speakMock).toHaveBeenCalledTimes(1)
      expect(spoken[0].lang).toBe('en-IN')
      expect(spoken[0].text).toContain('Track Gujarat Government Schemes')

      const stopBtn = screen.getByRole('button', { name: /Stop reading/i })
      fireEvent.click(stopBtn)
      expect(cancelMock).toHaveBeenCalled()
    })

    it('speaks question, auto-selects on match, and asks to choose again on mismatch', () => {
      const spokenUtterances: { text: string; lang: string; onend: (() => void) | null }[] = []
      const recognitionInstances: {
        lang: string
        onstart: (() => void) | null
        onresult: ((e: unknown) => void) | null
        onend: (() => void) | null
        start: ReturnType<typeof vi.fn>
        stop: ReturnType<typeof vi.fn>
        abort: ReturnType<typeof vi.fn>
      }[] = []

      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        writable: true,
        value: {
          speak: vi.fn((utt: { text: string; lang: string; onend: (() => void) | null }) => {
            spokenUtterances.push(utt)
          }),
          cancel: vi.fn(),
        },
      })
      Object.defineProperty(window, 'SpeechSynthesisUtterance', {
        configurable: true,
        writable: true,
        value: class MockUtterance {
          text: string
          lang = ''
          onend: (() => void) | null = null
          onerror: (() => void) | null = null
          constructor(text: string) {
            this.text = text
          }
        },
      })
      Object.defineProperty(window, 'SpeechRecognition', {
        configurable: true,
        writable: true,
        value: class MockRecognition {
          lang = ''
          continuous = false
          interimResults = false
          maxAlternatives = 1
          onstart: (() => void) | null = null
          onresult: ((e: unknown) => void) | null = null
          onerror: ((e: unknown) => void) | null = null
          onend: (() => void) | null = null
          start = vi.fn(() => {
            this.onstart?.()
          })
          stop = vi.fn()
          abort = vi.fn()
          constructor() {
            recognitionInstances.push(this)
          }
        },
      })

      const onConfirm = vi.fn()
      const options: QuestionOption[] = [
        { value: 'student', label: { en: 'Student', gu: 'વિદ્યાર્થી', hi: 'विद्यार्थी' } },
        { value: 'farmer', label: { en: 'Farmer', gu: 'ખેડૂત', hi: 'किसान' } },
      ]

      render(
        <JourneyProvider>
          <VoiceInputModal
            isOpen={true}
            onClose={vi.fn()}
            questionTitle="What is your occupation?"
            options={options}
            onConfirmAnswer={onConfirm}
            language="en"
          />
        </JourneyProvider>,
      )

      // 1. Speaks question first before listening
      expect(spokenUtterances).toHaveLength(1)
      expect(spokenUtterances[0].text).toContain('What is your occupation?')
      expect(recognitionInstances).toHaveLength(0)

      act(() => {
        spokenUtterances[0].onend?.()
      })
      expect(recognitionInstances).toHaveLength(1)

      // 2. Unmatched answer triggers spoken retry prompt and re-listens
      act(() => {
        recognitionInstances[0].onresult?.({
          resultIndex: 0,
          results: [[{ transcript: 'random unrelated words' }]],
        })
        // Simulate final flag
        const item = Object.assign([{ transcript: 'random unrelated words' }], { isFinal: true })
        recognitionInstances[0].onresult?.({ resultIndex: 0, results: [item] })
        recognitionInstances[0].onend?.()
      })

      expect(onConfirm).not.toHaveBeenCalled()
      expect(spokenUtterances).toHaveLength(2)
      expect(spokenUtterances[1].text).toContain('choose again')

      act(() => {
        spokenUtterances[1].onend?.()
      })
      expect(recognitionInstances).toHaveLength(2)

      // 3. Matching answer directly confirms and advances without manual click
      act(() => {
        const item = Object.assign([{ transcript: 'farmer' }], { isFinal: true })
        recognitionInstances[1].onresult?.({ resultIndex: 0, results: [item] })
        recognitionInstances[1].onend?.()
      })

      expect(onConfirm).toHaveBeenCalledTimes(1)
      expect(onConfirm).toHaveBeenCalledWith('farmer')

      delete (window as unknown as Record<string, unknown>).SpeechRecognition
    })

    it('prefers Google/natural voices on Linux desktop while preserving mobile OS voices', () => {
      const desktopVoices = [
        { name: 'English (Caribbean)', voiceURI: 'English (Caribbean)', lang: 'en-029', localService: true, default: true },
        { name: 'English (America)+Adam', voiceURI: 'English (America)+Adam', lang: 'en-US', localService: true, default: false },
        { name: 'Google US English', voiceURI: 'Google US English', lang: 'en-US', localService: false, default: false },
        { name: 'Google UK English Female', voiceURI: 'Google UK English Female', lang: 'en-GB', localService: false, default: false },
        { name: 'Hindi', voiceURI: 'Hindi', lang: 'hi', localService: true, default: false },
        { name: 'Google हिन्दी', voiceURI: 'Google हिन्दी', lang: 'hi-IN', localService: false, default: false },
      ] as unknown as SpeechSynthesisVoice[]

      expect(selectPreferredVoice(desktopVoices, 'en', true)?.name).toBe('Google UK English Female')
      expect(selectPreferredVoice(desktopVoices, 'hi', true)?.name).toBe('Google हिन्दी')

      const mobileVoices = [
        { name: 'Android English India', voiceURI: 'en-in-local', lang: 'en-IN', localService: true, default: true },
        { name: 'Android Gujarati India', voiceURI: 'gu-in-local', lang: 'gu-IN', localService: true, default: false },
      ] as unknown as SpeechSynthesisVoice[]

      expect(selectPreferredVoice(mobileVoices, 'en', false)?.name).toBe('Android English India')
      expect(selectPreferredVoice(mobileVoices, 'gu', false)?.name).toBe('Android Gujarati India')
    })

    it('shows clear service error notice and working typed fallback on desktop recognition errors', () => {
      let recCreated = false

      Object.defineProperty(window, 'SpeechRecognition', {
        configurable: true,
        writable: true,
        value: class MockFailingRecognition {
          lang = ''
          continuous = false
          interimResults = false
          maxAlternatives = 1
          onstart: (() => void) | null = null
          onresult: ((e: unknown) => void) | null = null
          onerror: ((e: { error: string }) => void) | null = null
          onend: (() => void) | null = null
          start = vi.fn(() => {
            this.onerror?.({ error: 'network' })
          })
          stop = vi.fn()
          abort = vi.fn()
          constructor() {
            recCreated = true
          }
        },
      })

      const onConfirm = vi.fn()
      const options: QuestionOption[] = [
        { value: 'student', label: { en: 'Student', gu: 'વિદ્યાર્થી', hi: 'विद्यार्थी' } },
        { value: 'farmer', label: { en: 'Farmer', gu: 'ખેડૂત', hi: 'किसान' } },
      ]

      render(
        <JourneyProvider>
          <VoiceInputModal
            isOpen={true}
            onClose={vi.fn()}
            questionTitle="What is your occupation?"
            options={options}
            onConfirmAnswer={onConfirm}
            language="en"
          />
        </JourneyProvider>,
      )

      expect(recCreated).toBe(true)
      expect(screen.getByRole('alert')).toHaveTextContent(/could not connect/i)

      const input = screen.getByLabelText(/Or type your answer/i)
      fireEvent.change(input, { target: { value: 'student' } })
      fireEvent.submit(input.closest('form')!)

      expect(onConfirm).toHaveBeenCalledWith('student')
      delete (window as unknown as Record<string, unknown>).SpeechRecognition
    })
  })
})
