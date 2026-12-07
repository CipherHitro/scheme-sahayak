import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { JourneyProvider } from '../app/JourneyContext'
import { SchemeDetailPage } from '../features/scheme-detail/SchemeDetailPage'
import { setStoredJourneyState, setStoredLanguage } from '../lib/storage'
import { SCHEMES_DATASET } from '../data/schemes'
import { SAMPLE_PERSONAS } from '../data/personas'
import { BeneficiaryProfileSchema, SchemeRecordSchema } from '../data/validation'
import { evaluateRule, evaluateScheme } from '../domain/eligibility/evaluator'
import { isSchemeTargetedToSubject } from '../domain/eligibility/targeting'
import { formatAnswerValue } from '../domain/question.defs'
import { buildSubject } from '../domain/subject'

function schemeById(id: string) {
  const scheme = SCHEMES_DATASET.find((record) => record.id === id)
  if (!scheme) throw new Error(`Missing scheme: ${id}`)
  return scheme
}

describe('Merged scheme dataset', () => {
  it('keeps all 11 contributed schemes available in the validated dataset', () => {
    for (const id of [
      'pmegp', 'mahila_swavalamban', 'manav_kalyan', 'pm_vishwakarma', 'pmfme',
      'cgtmse', 'pm_svanidhi', 'nmmss', 'gujarat_sc_pre_ssc',
      'sarasvati_sadhana', 'gujarat_bocw_education',
    ]) {
      expect(schemeById(id).verification.status).toBe('needs_review')
    }
  })

  it.each(['gujarat_sc_pre_ssc', 'sarasvati_sadhana'])(
    'evaluates the caste criterion of %s using the profile category',
    (id) => {
      const rule = schemeById(id).rules.find((candidate) => candidate.field === 'category')
      if (!rule) throw new Error('Missing category rule')
      const subject = buildSubject(SAMPLE_PERSONAS.student)
      expect(evaluateRule(rule, { ...subject, category: 'sc' }).result).toBe('pass')
      expect(evaluateRule(rule, { ...subject, category: 'general' }).result).toBe('fail')
    },
  )

  it('accepts and matches street vending for both primary and family profiles', () => {
    const sample = SAMPLE_PERSONAS.student
    const parsed = BeneficiaryProfileSchema.parse({
      ...sample,
      occupation: 'street_vendor',
      familyMembers: sample.familyMembers.map((member) => ({ ...member, occupation: 'street_vendor' })),
    })
    const scheme = schemeById('pm_svanidhi')
    expect(isSchemeTargetedToSubject(scheme, buildSubject(parsed))).toBe(true)
    expect(isSchemeTargetedToSubject(scheme, buildSubject(parsed, parsed.familyMembers[0].id))).toBe(true)
    expect(isSchemeTargetedToSubject(scheme, buildSubject(sample))).toBe(false)
    for (const language of ['en', 'gu', 'hi'] as const) {
      expect(formatAnswerValue('occupation', 'street_vendor', language)).not.toBe('street_vendor')
    }
  })

  it('preserves unmodeled grade and trade criteria without treating them as automated rules', () => {
    for (const [id, checkId] of [
      ['pmegp', 'rule-pmegp-education'],
      ['pm_vishwakarma', 'rule-vishwakarma-occupation'],
      ['nmmss', 'rule-nmmss-education'],
      ['gujarat_sc_pre_ssc', 'rule-sc-prescholarship-education'],
      ['sarasvati_sadhana', 'rule-sarasvati-education'],
    ]) {
      const scheme = schemeById(id)
      expect(scheme.rules.some((rule) => rule.id === checkId)).toBe(false)
      expect(scheme.manualChecks?.map((criterion) => criterion.id)).toContain(checkId)
      expect(SchemeRecordSchema.safeParse({
        ...scheme, verification: { status: 'verified', reviewer: null },
      }).success).toBe(false)
    }
  })

  it('shows parent and child requirements on the scheme detail page', () => {
    const profile = SAMPLE_PERSONAS.student
    setStoredLanguage('en')
    setStoredJourneyState({
      language: 'en', textScale: 1, consentGiven: true, mode: 'citizen',
      currentProfile: profile, activeSubjectId: profile.id,
      selectedSchemeId: 'gujarat_bocw_education', documentConfirmations: {},
    })
    render(
      <MemoryRouter initialEntries={['/schemes/gujarat_bocw_education']}>
        <JourneyProvider>
          <Routes>
            <Route path="/schemes/:schemeId" element={<SchemeDetailPage />} />
          </Routes>
        </JourneyProvider>
      </MemoryRouter>,
    )
    expect(screen.getByText('Parent or guardian must be a registered construction worker')).toBeVisible()
    expect(screen.getByText('Benefit is intended for the eligible child of the registered worker')).toBeVisible()
  })

  it('keeps construction-worker education assistance visible and pending a manual check', () => {
    const scheme = schemeById('gujarat_bocw_education')
    const parent = buildSubject(SAMPLE_PERSONAS.farmer)
    const child = buildSubject(SAMPLE_PERSONAS.student)
    expect(scheme.rules.every((rule) => rule.field !== 'occupation')).toBe(true)
    expect(isSchemeTargetedToSubject(scheme, parent)).toBe(true)
    expect(isSchemeTargetedToSubject(scheme, child)).toBe(true)
    expect(evaluateScheme(scheme, parent, new Date('2026-12-06')).state).toBe('needs_verification')
    expect(scheme.verification.note).toMatch(/registration and the child’s enrolment/)
    expect(scheme.requiredDocuments.some((document) => document.documentTypeId === 'worker_registration_card')).toBe(true)
  })
})
