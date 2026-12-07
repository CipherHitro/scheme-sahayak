import intake from '../../scheme-sahayak-gujarat-catalog-2026-12-06.json'
import translations from './schemeCatalogTranslations.json'
import { SCHEME_AUDIENCES, type SchemeAudience, type SchemeRecord } from '../domain/scheme.types'
import type { DocumentTypeId, SchemeDocumentRequirement } from '../domain/document.types'
import type { LocalisedText } from '../domain/profile.types'
import { getCatalogRules } from './catalogRules'
import { validateSchemes } from './validation'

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

// These document types can be confirmed in the existing checklist. Full source
// descriptions stay visible even when a document has no shared checklist ID.
const checklistTypes: [RegExp, DocumentTypeId][] = [
  [/^(Parent |Current |Competent-authority |Family )?income certificate/i, 'income_certificate'],
  [/^Class 12 marksheet$|^Qualifying marksheets$/i, 'marksheet'],
  [/^Admission committee letter$/i, 'bonafide_certificate'],
  [/^(Applicable )?caste certificate$/i, 'caste_certificate'],
  [/^Competent authority disability certificate|^Disability identity card$/i, 'disability_certificate'],
  [/^Cultivable land record|^7\/12/i, 'land_record_7_12'],
  [/^(Student |Applicant )?Aadhaar( card| copy)?$/i, 'aadhaar_card'],
  [/^Ration card( copy)?$/i, 'ration_card'],
  [/^(Student |Applicant )?bank passbook|^Self-attested first page of the beneficiary savings account$/i, 'bank_passbook'],
  [/^Government identity proof$/i, 'identity_proof'],
]

function getChecklist(documents: LocalisedText[]): SchemeDocumentRequirement[] {
  const requirements = new Map<DocumentTypeId, SchemeDocumentRequirement>()
  for (const helpText of documents) {
    const documentTypeId = checklistTypes.find(([pattern]) => pattern.test(helpText.en))?.[1]
    if (documentTypeId && !requirements.has(documentTypeId)) {
      requirements.set(documentTypeId, { documentTypeId, required: true, helpText })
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
  }
})

export const SCHEMES_DATASET = validateSchemes(records)
export const SCHEMES_BY_ID = new Map(SCHEMES_DATASET.map((scheme) => [scheme.id, scheme]))
export const SAMPLE_SCHEMES = SCHEMES_DATASET
