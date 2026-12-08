import { describe, expect, it } from 'vitest'
import { DOCUMENT_CATALOG } from '../data/documentCatalog'
import { getDocumentGuide, getDocumentGuideId, getSourceDocumentGuideIds } from '../data/documentGuideLookup'
import { SCHEMES_BY_ID, SCHEMES_DATASET } from '../data/schemes'

describe('document acquisition guides', () => {
  it('has an issuer, preparation list, steps and official links for every document type in each language', () => {
    for (const entry of DOCUMENT_CATALOG) {
      for (const language of ['en', 'gu', 'hi'] as const) {
        const guide = getDocumentGuide(entry.id, language)
        expect(guide?.issuer).toBeTruthy()
        expect(guide?.bring).toBeTruthy()
        expect(guide?.steps[0]).toBeTruthy()
        expect(guide?.sources[0]).toMatch(/^https:\/\//)
      }
    }
  })

  it('covers named source documents and keeps vague issuer instructions linked to their scheme', () => {
    const withoutGuides = new Set(SCHEMES_DATASET.flatMap((scheme) =>
      scheme.catalog?.documents.filter((doc) => !getSourceDocumentGuideIds(doc.en).length).map((doc) => doc.en) ?? [],
    ))
    expect([...withoutGuides]).toEqual([
      'The guidelines say the institution checks evidence and may ask for certificates or affidavits. Confirm the institute list for the applicant before using this as a checklist.',
      'See section 3.3 for the full fresh and renewal upload lists.',
    ])
  })

  it('distinguishes mine workers, education routes, and scheme-specific eKYC', () => {
    const labour = SCHEMES_BY_ID.get('labour-wards-post-matric')?.requiredDocuments.find((doc) => doc.documentTypeId === 'worker_registration_card')
    const mysy = SCHEMES_BY_ID.get('mysy')?.requiredDocuments.find((doc) => doc.documentTypeId === 'bonafide_certificate')
    expect(labour && getDocumentGuideId(labour)).toBe('mine_worker')
    expect(mysy && getDocumentGuideId(mysy)).toBe('admission_letter')
    expect(getSourceDocumentGuideIds('Aadhaar for official age check and eKYC')).toContain('ayushman_ekyc')
    expect(getSourceDocumentGuideIds('Aadhaar for official age check and eKYC')).not.toContain('pm_kisan_ekyc')
    expect(getSourceDocumentGuideIds('Joint ownership NOC where applicable')).toEqual(['joint_noc'])
  })
})
