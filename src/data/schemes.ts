import intake from '../../scheme-sahayak-gujarat-catalog-2026-12-06.json'
import translations from './schemeCatalogTranslations.json'
import { SCHEME_AUDIENCES, type SchemeAudience, type SchemeRecord } from '../domain/scheme.types'
import type { DocumentTypeId, SchemeDocumentRequirement } from '../domain/document.types'
import type { LocalisedText } from '../domain/profile.types'
import { getCatalogRules } from './catalogRules'
import { validateSchemes } from './validation'
import { buildAvailability } from '../domain/application-availability'

const localized: Record<string, Omit<LocalisedText, 'en'>> = translations
const missingBenefit: LocalisedText = {
  en: 'Check the official source for benefit details.',
  gu: 'લાભની વિગતો માટે સત્તાવાર માહિતી જુઓ.',
  hi: 'लाभ की जानकारी के लिए आधिकारिक स्रोत देखें।',
}

function translate(en: string): LocalisedText {
  const translated = localized[en]
  if (!translated?.gu || !translated?.hi) throw new Error(`Missing catalog translation: ${en}`)
  return { en, ...translated }
}

function audience(name: string): SchemeAudience {
  const value = SCHEME_AUDIENCES.find((item) => item === name)
  if (!value) throw new Error(`Unknown scheme audience: ${name}`)
  return value
}

// These document types can be confirmed in the profile and checklist. Full source
// descriptions stay visible even when a document has no shared checklist ID.
const checklistTypes: [RegExp, DocumentTypeId][] = [
  [/income certificate|income proof/i, 'income_certificate'],
  [/marksheet|qualifying marksheets|last academic qualification proof|entrance result/i, 'marksheet'],
  [/admission committee letter|institution-head certificate|admission offer|admission rank/i, 'bonafide_certificate'],
  [/caste.*certificate|category certificate|ST or PVTG certificate/i, 'caste_certificate'],
  [/disability.*certificate|disability identity card/i, 'disability_certificate'],
  [/land record|7\/12|tenancy certificate|small or marginal farmer certificate|Talati evidence/i, 'land_record_7_12'],
  [/aadhaar/i, 'aadhaar_card'],
  [/mobile number|contact and bank-account/i, 'mobile_number'],
  [/ration card/i, 'ration_card'],
  [/bank passbook|bank account|bank-account|post-office account|savings account|applicant bank proof/i, 'bank_passbook'],
  [/government identity proof|student identity/i, 'identity_proof'],
  [/address proof/i, 'address_proof'],
  [/quotation/i, 'machinery_quotation'],
  [/worker identity card|mine-worker/i, 'worker_registration_card'],
  [/age proof|school-leaving certificate/i, 'age_proof'],
  [/photograph|passport-size photo/i, 'photograph'],
  [/\bBPL\b/i, 'bpl_card'],
  [/death certificate|supporting proof of death|widow-status proof/i, 'death_certificate'],
  [/fee receipt|tuition-fee|lodging assistance/i, 'fee_receipt'],
]

function getChecklist(documents: LocalisedText[]): SchemeDocumentRequirement[] {
  const requirements = new Map<DocumentTypeId, SchemeDocumentRequirement>()
  for (const helpText of documents) {
    // These qualifiers describe applicability, not applicant facts. Keep the
    // source guidance, but do not automatically mark this evidence missing.
    const required = !/\b(?:if (?:applicable|required|claiming)|where (?:applicable|required|the component requires it)|as applicable)\b|^applicable\b/i.test(helpText.en)
    for (const [pattern, documentTypeId] of checklistTypes) {
      if (!pattern.test(helpText.en)) continue
      const previous = requirements.get(documentTypeId)
      if (!previous || (!previous.required && required)) {
        requirements.set(documentTypeId, { documentTypeId, required, helpText })
      }
    }
  }
  return [...requirements.values()]
}

const schemeIds = new Set<string>()
const records: SchemeRecord[] = intake.schemes.map((source) => {
  if (schemeIds.has(source.id)) throw new Error(`Duplicate scheme ID: ${source.id}`)
  schemeIds.add(source.id)

  const benefits = (source.benefits ?? []).map(translate)
  const documents = (source.requiredDocuments ?? []).map(translate)
  const steps = (source.application.steps ?? []).map(translate)
  const sourceUrls = [...new Set(source.sources)]
  const resourceUrls = [...new Set([
    ...(source.guidance ?? []), ...(source.forms ?? []).map((form) => form.url),
  ])].filter((url) => url !== source.application.url && !sourceUrls.includes(url))
  return {
    id: source.id,
    name: translate(source.name),
    department: translate(source.jurisdiction),
    summary: benefits[0] ?? missingBenefit,
    benefitDescription: benefits[0] ?? missingBenefit,
    beneficiaryScope: source.id === 'pm-kisan' || source.id === 'nfbs-sankat-mochan' ? 'household' : 'individual',
    rules: getCatalogRules(source.id),
    requiredDocuments: getChecklist(documents),
    catalog: {
      audiences: [source.primaryAudience, ...source.otherAudiences].map(audience),
      eligibility: (source.eligibility ?? []).map(translate),
      benefits,
      documents,
      applicationChannel: translate(source.application.channel),
      sourceUrls,
      resourceUrls,
    },
    applicationSteps: {
      en: steps.map((step) => step.en),
      gu: steps.map((step) => step.gu),
      hi: steps.map((step) => step.hi),
    },
    applicationUrl: source.application.url,
    sourceUrl: sourceUrls[0],
    lastVerifiedAt: null,
    version: intake.asOf,
    verification: { status: 'needs_review', reviewer: null },
    availability: buildAvailability(source),
  }
})

export const SCHEMES_DATASET = validateSchemes(records)
export const SCHEMES_BY_ID = new Map(SCHEMES_DATASET.map((scheme) => [scheme.id, scheme]))
export const SAMPLE_SCHEMES = SCHEMES_DATASET
