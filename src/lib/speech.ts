import type { Language } from '../domain/profile.types'
import type { QuestionOption } from '../domain/question.defs'

/**
 * Maps application language code to standard BCP 47 Web Speech locale tag.
 */
export function getSpeechLocale(language: Language = 'en'): 'gu-IN' | 'hi-IN' | 'en-IN' {
  switch (language) {
    case 'gu':
      return 'gu-IN'
    case 'hi':
      return 'hi-IN'
    case 'en':
    default:
      return 'en-IN'
  }
}

/**
 * Detects whether the current browser supports SpeechRecognition.
 */
export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window
}

/**
 * Detects whether the current browser supports SpeechSynthesis.
 */
export function isSpeechSynthesisSupported(): boolean {
  if (typeof window === 'undefined') return false
  return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

/**
 * Returns SpeechRecognition constructor if available in browser.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getSpeechRecognitionConstructor(): (new () => any) | null {
  if (typeof window === 'undefined') return null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const win = window as any
  return win.SpeechRecognition || win.webkitSpeechRecognition || null
}

function normalizeDigits(value: string): string {
  return value.replace(/[૦-૯०-९]/g, (digit) =>
    String(digit.charCodeAt(0) - (digit >= '૦' ? 0x0ae6 : 0x0966)),
  )
}

function normalize(text: string): string {
  return normalizeDigits(text.normalize('NFKC'))
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()
}

function includesPhrase(text: string, phrase: string): boolean {
  return phrase.length > 0 && ` ${text} `.includes(` ${phrase} `)
}

const NUMBER_WORDS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, first: 1, second: 2, third: 3, fourth: 4, fifth: 5,
  एक: 1, दो: 2, तीन: 3, चार: 4, पाँच: 5, पांच: 5, छह: 6, सात: 7, आठ: 8, नौ: 9, दस: 10, ग्यारह: 11, बारह: 12,
  पहला: 1, दूसरा: 2, तीसरा: 3, चौथा: 4,
  એક: 1, બે: 2, ત્રણ: 3, ચાર: 4, પાંચ: 5, છ: 6, સાત: 7, આઠ: 8, નવ: 9, દસ: 10, અગિયાર: 11, બાર: 12,
  પહેલો: 1, પહેલું: 1, બીજો: 2, બીજું: 2, ત્રીજો: 3, ત્રીજું: 3,
  ek: 1, do: 2, be: 2, teen: 3, tran: 3, chaar: 4, char: 4, paanch: 5, panch: 5, chhe: 6, saat: 7, aath: 8, nau: 9, das: 10,
}

function readSmallNumber(text: string): number | undefined {
  if (/^\d{1,3}$/.test(text)) return Number(text)
  if (Object.hasOwn(NUMBER_WORDS, text)) return NUMBER_WORDS[text]
  return undefined
}

const UNKNOWN_PHRASES = [
  'unknown', 'i do not know', 'i don t know', 'dont know', 'not sure', 'skip',
  'મને ખબર નથી', 'મને ખાતરી નથી', 'ખબર નથી', 'nathi khabar', 'khabar nathi',
  'पता नहीं', 'मालूम नहीं', 'जानकारी नहीं है', 'मुझे जानकारी नहीं है', 'pata nahi', 'maloom nahi',
]

const AFFIRMATIVE_PHRASES = [
  'yes', 'yeah', 'yup', 'true', 'હા', 'હાં', 'ખરું', 'हाँ', 'हां', 'सही', 'जी हाँ', 'haan', 'ha',
]

const NEGATIVE_PHRASES = [
  'no', 'nope', 'false', 'ના', 'નથી', 'નહીં', 'ખોટું', 'नहीं', 'नही', 'गलत', 'nahi', 'nahin',
]

const OPTION_ALIASES: Record<string, string[]> = {
  Gujarat: ['gujarat', 'ગુજરાત', 'गुजरात', 'gujrat'],
  Other: ['other state', 'outside gujarat', 'અન્ય રાજ્ય', 'બીજું રાજ્ય', 'अन्य राज्य'],
  farmer: ['farmer', 'ખેડૂત', 'किसान', 'kisan', 'khedut'],
  student: ['student', 'વિદ્યાર્થી', 'विद्यार्थी', 'छात्र', 'छात्रा', 'vidyarthi'],
  retired_or_senior: ['senior', 'senior citizen', 'retired', 'વડીલ', 'નિવૃત્ત', 'વરિષ્ઠ નાગરિક', 'बुजुर्ग', 'वरिष्ठ नागरिक'],
  homemaker: ['homemaker', 'housewife', 'ગૃહિણી', 'गृहिणी'],
  self_employed: ['self employed', 'business', 'artisan', 'સ્વરોજગાર', 'કારીગર', 'વ્યવસાય', 'स्वरोजगार', 'व्यापार'],
  salaried: ['salaried', 'job', 'employee', 'નોકરી', 'નોકરીયાત', 'नौकरी', 'वेतनभोगी'],
  unemployed: ['unemployed', 'no job', 'બેરોજગાર', 'बेरोजगार'],
  female: ['female', 'woman', 'મહિલા', 'સ્ત્રી', 'महिला', 'औरत', 'mahila'],
  male: ['male', 'man', 'પુરુષ', 'पुरुष'],
  widowed: ['widow', 'widowed', 'વિધવા', 'विधवा'],
  married: ['married', 'પરિણીત', 'विवाहित'],
  single: ['single', 'unmarried', 'અપરિણીત', 'अविवाहित'],
  divorced_or_separated: ['divorced', 'separated', 'છૂટાછેડા', 'તલાક', 'तलाकशुदा', 'तलाक'],
  below_class_8: ['below class 8', 'primary', 'પ્રાથમિક', 'प्राथमिक'],
  class_8_to_10: ['class 8', 'class 9', 'class 10', 'secondary', 'માધ્યમિક', 'माध्यमिक'],
  class_11_12: ['class 11', 'class 12', 'higher secondary', 'ઉચ્ચતર માધ્યમિક', 'उच्चतर माध्यमिक'],
  diploma_or_iti: ['diploma', 'iti', 'ડિપ્લોમા', 'આઈટીઆઈ', 'डिप्लोमा', 'आईटीआई'],
  undergraduate: ['undergraduate', 'graduate', 'college', 'degree', 'સ્નાતક', 'કોલેજ', 'स्नातक', 'कॉलेज'],
  postgraduate: ['postgraduate', 'masters', 'pg', 'અનુસ્નાતક', 'स्नातकोत्तर'],
  under_1l: ['under 1 lakh', 'below 1 lakh', '૧ લાખથી ઓછી', '1 લાખથી ઓછી', '1 लाख से कम'],
  '1l_2_5l': ['1 to 2 5 lakh', '૧ થી ૨ ૫ લાખ', '1 से 2 5 लाख'],
  '2_5l_5l': ['2 5 to 5 lakh', '૨ ૫ થી ૫ લાખ', '2 5 से 5 लाख'],
  above_5l: ['above 5 lakh', 'more than 5 lakh', '૫ લાખથી વધુ', '5 लाख से अधिक'],
  bpl: ['bpl', 'b p l', 'બીપીએલ', 'बीपीएल', 'below poverty line'],
  aay: ['aay', 'a a y', 'antyodaya', 'અંત્યોદય', 'अंत्योदय'],
  apl: ['apl', 'a p l', 'એપીએલ', 'एपीएल', 'above poverty line'],
  none: ['no ration card', 'રેશન કાર્ડ નથી', 'राशन कार्ड नहीं'],
  general: ['general', 'open', 'સામાન્ય', 'सामान्य'],
  sc: ['sc', 's c', 'scheduled caste', 'એસ સી', 'અનુસૂચિત જાતિ', 'एस सी', 'अनुसूचित जाति'],
  st: ['st', 's t', 'scheduled tribe', 'એસ ટી', 'અનુસૂચિત જનજાતિ', 'एस टी', 'अनुसूचित जनजाति'],
  sebc: ['sebc', 'obc', 'o b c', 'ઓ બી સી', 'ओ बी सी'],
  ews: ['ews', 'e w s', 'ઈ ડબ્લ્યુ એસ', 'ई डब्ल्यू एस'],
}

/**
 * Extracts a spoken whole-number age (0-120) if present in a transcript.
 */
export function parseSpokenAge(transcript: string): number | undefined {
  if (!transcript.trim()) return undefined
  const digitsFixed = normalizeDigits(transcript)
  if (/(?:^|\s)[-−]\s*\d|\d[.,]\d/.test(digitsFixed)) return undefined
  const stripped = normalize(transcript)
    .replace(/^(?:i am|i m|my age is|age|मेरी उम्र|उम्र|मैं|मेरी आयु|મારી ઉંમર|હું)\s+/u, '')
    .replace(/\s+(?:years?(?: old)?|साल|वर्ष|વર્ષ|સાલ)(?:\s+(?:हूं|हूँ|है|છું|છે))?$/u, '')
  const direct = readSmallNumber(stripped)
  if (direct !== undefined && direct <= 120) return direct
  const numericMatch = /\b(\d{1,3})\b/.exec(digitsFixed)
  if (numericMatch) {
    const val = Number(numericMatch[1])
    if (val <= 120) return val
  }
  return undefined
}

/**
 * Matches a user-spoken voice transcript to available question options.
 * Handles English, Gujarati, and Hindi affirmations, negations, option numbers, and category values.
 */
export function matchTranscriptToOption(
  transcript: string,
  options: QuestionOption[],
  language: Language = 'en',
): QuestionOption | null {
  if (!transcript || !options || options.length === 0) return null

  const cleaned = normalize(transcript)
  if (!cleaned) return null

  // 1. Check numbered option selection ("option 1", "number 2", "1", "વિકલ્પ બે", "विकल्प दो")
  const numbered =
    /^(?:(?:option|choice|number|vikalp|विकल्प|ऑप्शन|नंबर|વિકલ્પ|નંબર)(?:\s+(?:number|नंबर|નંબર))?\s+)?(.+)$/u.exec(
      cleaned,
    )
  if (numbered) {
    const num = readSmallNumber(numbered[1].trim())
    if (num !== undefined && num >= 1 && num <= options.length) {
      return options[num - 1]
    }
  }

  // 2. Check explicit "I don't know" before boolean "no" (since "know" or phrases can overlap)
  if (UNKNOWN_PHRASES.some((phrase) => cleaned === normalize(phrase) || includesPhrase(cleaned, normalize(phrase)))) {
    const unknownOpt = options.find((o) => o.value === 'unknown' || o.value === null)
    if (unknownOpt) return unknownOpt
  }

  // 3. Check for boolean yes/no patterns using whole-phrase boundaries
  const isAffirmative = AFFIRMATIVE_PHRASES.some((pat) => includesPhrase(cleaned, normalize(pat)))
  const isNegative = NEGATIVE_PHRASES.some((pat) => includesPhrase(cleaned, normalize(pat)))

  if (isAffirmative && !isNegative) {
    const trueOpt = options.find((o) => o.value === true || String(o.value).toLowerCase() === 'yes')
    if (trueOpt) return trueOpt
  }

  if (isNegative && !isAffirmative) {
    const falseOpt = options.find((o) => o.value === false || String(o.value).toLowerCase() === 'no')
    if (falseOpt) return falseOpt
  }

  if (isNegative) return null

  // 4. Exact match with option labels across languages or option value
  const exactMatches = options.filter((option) => {
    const labels = [option.label[language], ...Object.values(option.label), typeof option.value === 'string' ? option.value : '']
    return labels.some((label) => {
      const norm = normalize(label)
      return norm.length > 0 && cleaned === norm
    })
  })
  if (exactMatches.length === 1) return exactMatches[0]

  // 5. Alias and label-prefix phrase match (avoiding ambiguous multi-option hits)
  const candidates = options.filter((option) => {
    const valStr = typeof option.value === 'string' ? option.value : ''
    const prefixes = Object.values(option.label).map((name) => name.split(/[(/]/u, 1)[0])
    const terms = [...prefixes, ...(valStr ? OPTION_ALIASES[valStr] ?? [valStr] : [])]
    return terms.some((term) => {
      const norm = normalize(term)
      return norm.length > 1 && includesPhrase(cleaned, norm)
    })
  })
  if (candidates.length === 1) return candidates[0]

  // 6. Fallback: significant word overlap in active language
  const wordMatches = options.filter((option) => {
    const words = normalize(option.label[language] ?? option.label.en)
      .split(/\s+/)
      .filter((w) => w.length > 2)
    return words.some((w) => includesPhrase(cleaned, w))
  })
  return wordMatches.length === 1 ? wordMatches[0] : null
}
