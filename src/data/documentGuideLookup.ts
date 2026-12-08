import type { DocumentTypeId, SchemeDocumentRequirement } from '../domain/document.types'
import type { Language } from '../domain/profile.types'
import { DOCUMENT_CATALOG_MAP } from './documentCatalog'
import { DOCUMENT_GUIDES, DOCUMENT_GUIDE_VARIANTS, type DocumentGuide } from './documentGuides'

export type DocumentGuideId = DocumentTypeId | keyof typeof DOCUMENT_GUIDE_VARIANTS
const guides: Record<DocumentGuideId, DocumentGuide> = { ...DOCUMENT_GUIDES, ...DOCUMENT_GUIDE_VARIANTS }

// Match the catalogue's published summaries, including compound and conditional
// lines. These matches only supply instructions and never change eligibility.
const guideMatches: [RegExp, DocumentGuideId][] = [
  [/income certificate|income proof|^income certificate and/i, 'income_certificate'],
  [/marksheet|last academic qualification/i, 'marksheet'],
  [/entrance result|admission rank/i, 'entrance'],
  [/admission committee letter|admission offer|proof of admission/i, 'admission_letter'],
  [/student and parent self-declaration|institution-head certificate/i, 'mysy_forms'],
  [/tuition.fee receipt|^fee receipt/i, 'fee_receipt'],
  [/admission offer and fee structure/i, 'fee_schedule'],
  [/hostel and meal receipts/i, 'hostel'],
  [/caste .*certificate|caste certificate|category certificate|ST or PVTG certificate/i, 'caste_certificate'],
  [/disability (?:certificate|proof|identity card)/i, 'disability_certificate'],
  [/photograph|passport.size photo/i, 'photograph'],
  [/\bAadhaar\b(?![- ](?:seeded|linked))/i, 'aadhaar_card'],
  [/mobile number|contact and bank.account/i, 'mobile_number'],
  [/ration card/i, 'ration_card'],
  [/farmer ID/i, 'farmer_id'],
  [/\b7\/12\b|^cultivable land record/i, 'land_record_7_12'],
  [/tenancy certificate/i, 'tenancy'],
  [/small or marginal farmer certificate/i, 'small_farmer'],
  [/^eKYC for registered farmers/i, 'pm_kisan_ekyc'],
  [/official age check and eKYC/i, 'ayushman_ekyc'],
  [/bank or post.office account/i, 'post_account'],
  [/Aadhaar.seeded bank account|Aadhaar.linked account/i, 'bank_seeding'],
  [/bank passbook|bank account|bank.account|savings account|applicant bank proof/i, 'bank_passbook'],
  [/worker identity card|mine.worker/i, 'mine_worker'],
  [/\bBPL\b/i, 'bpl_card'],
  [/age proof|school.leaving certificate/i, 'age_proof'],
  [/death certificate|supporting proof of death/i, 'death_certificate'],
  [/COVID.related cause.of.death evidence|martyr certificate/i, 'swanath'],
  [/government identity proof|student identity/i, 'identity_proof'],
  [/address proof/i, 'address_proof'],
  [/widow.status proof/i, 'widow_proof'],
  [/assistance approval order|pension approval order/i, 'pension_order'],
  [/remarriage registration certificate/i, 'marriage'],
  [/consent from other heirs/i, 'heirs'],
  [/quotation/i, 'machinery_quotation'],
  [/experience proof/i, 'experience'],
  [/Mother and Child Protection card|stage.specific registration or child records/i, 'mcp'],
  [/Talati evidence/i, 'talati'],
  [/sale agreement|sale permission/i, 'land_permission'],
  [/GGRC inspection/i, 'ggrc'],
  [/joint ownership NOC/i, 'joint_noc'],
]

export const getSourceDocumentGuideIds = (description: string): DocumentGuideId[] =>
  guideMatches.filter(([pattern]) => pattern.test(description)).map(([, id]) => id)

const contextualGuides: Partial<Record<DocumentTypeId, readonly DocumentGuideId[]>> = {
  bank_passbook: ['post_account', 'bank_seeding'],
  bonafide_certificate: ['admission_letter', 'mysy_forms'],
  worker_registration_card: ['mine_worker'],
  land_record_7_12: ['tenancy', 'small_farmer', 'talati'],
  marksheet: ['entrance'],
  aadhaar_card: ['ayushman_ekyc'],
  death_certificate: ['widow_proof'],
  fee_receipt: ['hostel'],
}

export function getDocumentGuideId(requirement: Pick<SchemeDocumentRequirement, 'documentTypeId' | 'helpText'>): DocumentGuideId {
  const matches = getSourceDocumentGuideIds(requirement.helpText.en)
  return contextualGuides[requirement.documentTypeId]?.find((id) => matches.includes(id)) ?? requirement.documentTypeId
}

export function getDocumentGuide(id: DocumentGuideId, language: Language) {
  const entry = guides[id]
  if (!entry) return undefined
  return {
    id,
    title: entry.title?.[language] ?? DOCUMENT_CATALOG_MAP[id as DocumentTypeId]?.name[language],
    issuer: entry.issuer[language],
    bring: entry.bring[language],
    steps: entry.steps.map((step) => step[language]),
    sources: entry.sources,
  }
}
