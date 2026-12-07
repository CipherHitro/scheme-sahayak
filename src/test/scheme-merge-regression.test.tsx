import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import intake from '../../scheme-sahayak-gujarat-catalog-2026-12-06.json'
import { JourneyProvider } from '../app/JourneyContext'
import { CatalogPage } from '../features/results/CatalogPage'
import { SchemeDetailPage } from '../features/scheme-detail/SchemeDetailPage'
import { SCHEMES_BY_ID, SCHEMES_DATASET } from '../data/schemes'
import { SAMPLE_PERSONAS } from '../data/personas'
import { evaluateScheme } from '../domain/eligibility/evaluator'
import { isSchemeTargetedToSubject } from '../domain/eligibility/targeting'
import { buildSubject } from '../domain/subject'

afterEach(() => localStorage.clear())

const asOf = new Date(intake.asOf)

function schemeById(id: string) {
  const scheme = SCHEMES_BY_ID.get(id)
  if (!scheme) throw new Error(`Missing scheme: ${id}`)
  return scheme
}

describe('Static Gujarat catalog', () => {
  it('ships exactly the supplied IDs and preserves audience tags, source facts and application URLs', () => {
    expect(SCHEMES_DATASET.map((scheme) => scheme.id)).toEqual(intake.schemes.map((scheme) => scheme.id))
    for (const source of intake.schemes) {
      const scheme = schemeById(source.id)
      expect(scheme.catalog?.audiences).toEqual([source.primaryAudience, ...source.otherAudiences])
      expect(scheme.catalog?.eligibility.map((text) => text.en)).toEqual(source.eligibility ?? [])
      expect(scheme.catalog?.benefits.map((text) => text.en)).toEqual(source.benefits ?? [])
      expect(scheme.catalog?.documents.map((text) => text.en)).toEqual(source.requiredDocuments ?? [])
      expect(scheme.applicationSteps.en).toEqual(source.application.steps ?? [])
      expect(scheme.applicationUrl).toBe(source.application.url)
      expect(scheme.verification.status).toBe('needs_review')
    }
  })

  it('keeps an audience-relevant mismatch in the results while preserving source review status', () => {
    const scheme = schemeById('sarasvati_sadhana')
    const student = buildSubject(SAMPLE_PERSONAS.student)
    expect(isSchemeTargetedToSubject(scheme, student)).toBe(true)
    expect(isSchemeTargetedToSubject(scheme, buildSubject(SAMPLE_PERSONAS.farmer))).toBe(false)
    expect(evaluateScheme(scheme, student, asOf)).toMatchObject({
      state: 'needs_verification',
      profileMatch: 'not_matching',
    })
  })

  it('routes an older widow to both pensions and compares the actual age cutoff', () => {
    const widow = buildSubject(SAMPLE_PERSONAS.widow)
    expect(isSchemeTargetedToSubject(schemeById('ganga-swarupa'), widow)).toBe(true)
    const ayushman = schemeById('ayushman-vay-vandana-70-plus')
    expect(isSchemeTargetedToSubject(ayushman, widow)).toBe(true)
    expect(evaluateScheme(ayushman, { ...widow, age: 69 }, asOf).profileMatch).toBe('not_matching')
    expect(evaluateScheme(ayushman, { ...widow, age: 70 }, asOf).profileMatch).toBe('possible')
    expect(evaluateScheme(ayushman, { ...widow, age: null }, asOf).profileMatch).toBe('needs_verification')
  })

  it('keeps unclear conditions and unavailable application links pending', () => {
    const scheme = schemeById('gujarat-kisan-parivahan')
    expect(scheme.rules).toHaveLength(0)
    expect(scheme.applicationUrl).toBeNull()
    expect(evaluateScheme(scheme, buildSubject(SAMPLE_PERSONAS.farmer), asOf).profileMatch).toBe('needs_verification')
  })

  it('browses a category, searches by abbreviation, and localizes the detail without a profile', () => {
    render(
      <MemoryRouter initialEntries={['/browse']}>
        <JourneyProvider>
          <Routes>
            <Route path="/browse" element={<CatalogPage />} />
            <Route path="/schemes/:schemeId" element={<SchemeDetailPage />} />
          </Routes>
        </JourneyProvider>
      </MemoryRouter>,
    )

    expect(screen.getByRole('status')).toHaveTextContent('Showing 85 of 85 schemes')
    fireEvent.click(screen.getByRole('button', { name: 'Farmers' }))
    expect(screen.getByRole('status')).toHaveTextContent('Showing 33 of 85 schemes')
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'PM Kisan' } })
    fireEvent.click(screen.getByRole('link', { name: /Pradhan Mantri Kisan Samman Nidhi/i }))
    expect(screen.getByRole('heading', { name: /Eligibility in the source/i })).toBeVisible()
    expect(screen.getByRole('heading', { name: /Documents mentioned in the source/i })).toBeVisible()
    expect(screen.getByRole('heading', { name: /How to apply/i })).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'ગુજરાતી' }))
    expect(screen.getByRole('heading', { name: /પ્રધાનમંત્રી કિસાન સન્માન નિધિ/i })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'અરજી કેવી રીતે કરવી' })).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'हिन्दी' }))
    expect(screen.getByRole('heading', { name: /प्रधानमंत्री किसान सम्मान निधि/i })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'आवेदन कैसे करें' })).toBeVisible()
  })
})
