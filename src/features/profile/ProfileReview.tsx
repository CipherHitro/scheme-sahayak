import { useState } from 'react'
import {
  PencilSimple,
  UserPlus,
  Users,
  GraduationCap,
  Tractor,
  Trash,
  FileText,
  CheckCircle,
} from '@phosphor-icons/react'
import { Button } from '../../components/ui/Button'
import { PageListen } from '../../components/layout/PageListen'
import { DOCUMENT_CATALOG } from '../../data/documentCatalog'
import type { DocumentTypeId } from '../../domain/document.types'
import type { QuestionDef } from '../../domain/question.defs'
import { formatAnswerValue } from '../../domain/question.defs'
import type { BeneficiaryProfile, FamilyMember } from '../../domain/profile.types'
import { useTranslation } from '../../i18n'
import { SAMPLE_PERSONAS } from '../../data/personas'

export interface ProfileReviewProps {
  questions: QuestionDef[]
  answers: Partial<BeneficiaryProfile>
  familyMembers: FamilyMember[]
  selectedDocuments: Partial<Record<DocumentTypeId, boolean>>
  onEditQuestion: (index: number) => void
  onEditDocuments: () => void
  onAddFamilyMember: (member: FamilyMember) => void
  onRemoveFamilyMember: (memberId: string) => void
  onLoadSample: (key: 'student' | 'farmer' | 'senior') => void
}

export function ProfileReview({
  questions,
  answers,
  familyMembers,
  selectedDocuments,
  onEditQuestion,
  onEditDocuments,
  onAddFamilyMember,
  onRemoveFamilyMember,
  onLoadSample,
}: ProfileReviewProps) {
  const { t, language } = useTranslation()
  const [showMemberModal, setShowMemberModal] = useState(false)

  // Family member form state
  const [memName, setMemName] = useState('')
  const [memRelation, setMemRelation] = useState<'spouse' | 'child' | 'parent' | 'sibling' | 'other'>('spouse')
  const [memAge, setMemAge] = useState<number | null>(null)
  const [memGender, setMemGender] = useState<'female' | 'male' | 'other' | 'unknown'>('unknown')
  const [memOccupation, setMemOccupation] = useState<'student' | 'farmer' | 'homemaker' | 'salaried' | 'street_vendor' | 'retired_or_senior' | 'other' | 'unknown'>('unknown')
  const [memMarital, setMemMarital] = useState<'single' | 'married' | 'widowed' | 'divorced_or_separated' | 'unknown'>('unknown')

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault()
    if (!memName.trim()) return

    const newMember: FamilyMember = {
      id: `member-${Date.now()}`,
      displayName: memName.trim(),
      relationship: memRelation,
      age: memAge,
      gender: memGender,
      maritalStatus: memMarital,
      occupation: memOccupation,
      educationLevel: 'unknown',
      institutionType: 'unknown',
      disability: 'unknown',
    }

    onAddFamilyMember(newMember)
    setShowMemberModal(false)
    setMemName('')
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold text-neel tracking-tight">
            {t.profile.reviewTitle}
          </h1>
          <PageListen variant="ghost" pageKey="review" />
        </div>
        <p className="text-sm text-ink-2 leading-relaxed">
          {t.profile.reviewSubtitle}
        </p>
      </header>

      {/* Answer Summary Ledger */}
      <div className="bg-paper border border-line rounded-[14px] divide-y divide-line overflow-hidden">
        {questions.map((q, idx) => {
          const val = answers[q.field as keyof BeneficiaryProfile]
          const formattedVal = formatAnswerValue(q.field, val, language)

          return (
            <div
              key={q.field}
              className="p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-salt transition-colors"
            >
              <div className="space-y-1">
                <span className="text-xs font-semibold text-ink-2 block">
                  {q.title[language] ?? q.title.en}
                </span>
                <span className="text-sm sm:text-base font-semibold text-neel block">
                  {formattedVal}
                </span>
              </div>

              <Button
                size="compact"
                variant="ghost"
                icon={<PencilSimple />}
                onClick={() => onEditQuestion(idx)}
                aria-label={`Edit ${q.title[language] ?? q.title.en}`}
              >
                {t.profile.editAnswer}
              </Button>
            </div>
          )
        })}
      </div>

      {/* Selected Documents Summary */}
      <div className="bg-paper border border-line rounded-[14px] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="size-5 text-neel" />
            <h2 className="text-sm font-semibold text-neel">
              {t.profile.documentsReviewHeading}
            </h2>
          </div>

          <Button
            size="compact"
            variant="ghost"
            icon={<PencilSimple />}
            onClick={onEditDocuments}
            aria-label={`Edit ${t.profile.documentsReviewHeading}`}
          >
            {t.profile.editAnswer}
          </Button>
        </div>

        {(() => {
          const checkedDocs = DOCUMENT_CATALOG.filter((doc) => Boolean(selectedDocuments[doc.id]))
          if (checkedDocs.length === 0) {
            return (
              <p className="text-xs text-ink-2">
                {t.profile.noDocumentsSelected}
              </p>
            )
          }
          return (
            <ul className="flex flex-wrap gap-2">
              {checkedDocs.map((doc) => (
                <li
                  key={doc.id}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-mor-soft/40 text-neel border border-mor/25"
                >
                  <CheckCircle weight="fill" className="size-3.5 text-mor shrink-0" aria-hidden="true" />
                  <span>{doc.name[language] ?? doc.name.en}</span>
                </li>
              ))}
            </ul>
          )
        })()}
      </div>

      {/* Family Members Section */}
      <div className="bg-paper border border-line rounded-[14px] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="size-5 text-neel" />
            <h2 className="text-sm font-semibold text-neel">
              {t.profile.familyMembersTitle}
            </h2>
          </div>

          <Button
            size="compact"
            variant="secondary"
            icon={<UserPlus />}
            onClick={() => setShowMemberModal(true)}
          >
            {t.profile.addFamilyMemberBtn}
          </Button>
        </div>

        {familyMembers.length === 0 ? (
          <p className="text-xs text-ink-2">
            {t.profile.noFamilyMembers}
          </p>
        ) : (
          <div className="divide-y divide-line pt-1">
            {familyMembers.map((m) => (
              <div
                key={m.id}
                className="py-2.5 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <span className="font-semibold text-neel block">{m.displayName}</span>
                  <span className="text-ink-2">
                    {m.relationship} • {m.age} years • {m.occupation} • {m.maritalStatus}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveFamilyMember(m.id)}
                  aria-label={`Remove ${m.displayName}`}
                  className="p-1 text-madder hover:bg-madder-soft rounded transition-colors cursor-pointer"
                >
                  <Trash className="size-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add Family Member Inline Modal / Form */}
        {showMemberModal && (
          <form
            onSubmit={handleSaveMember}
            className="pt-3 border-t border-line space-y-3 bg-salt-2 p-3.5 rounded-[10px]"
          >
            <div className="text-xs font-semibold text-neel">
              {t.profile.addFamilyMemberBtn}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <input
                type="text"
                placeholder={t.profile.memberName}
                aria-label={t.profile.memberName}
                value={memName}
                onChange={(e) => setMemName(e.target.value)}
                required
                className="p-2 border border-line rounded bg-paper text-neel"
              />
              <select
                value={memRelation}
                onChange={(e) => setMemRelation(e.target.value as typeof memRelation)}
                className="p-2 border border-line rounded bg-paper text-neel"
              >
                {(['spouse', 'child', 'parent', 'sibling', 'other'] as const).map((relation) => (
                  <option key={relation} value={relation}>{t.common.relationship[relation]}</option>
                ))}
              </select>
              <input
                type="number"
                placeholder={t.profile.memberAge}
                aria-label={t.profile.memberAge}
                min={1}
                max={120}
                value={memAge ?? ''}
                onChange={(e) => setMemAge(e.target.value === '' ? null : Number(e.target.value))}
                className="p-2 border border-line rounded bg-paper text-neel"
              />
              <select
                value={memGender}
                onChange={(e) => setMemGender(e.target.value as typeof memGender)}
                className="p-2 border border-line rounded bg-paper text-neel"
              >
                <option value="unknown">{formatAnswerValue('gender', 'unknown', language)}</option>
                {(['female', 'male', 'other'] as const).map((value) => (
                  <option key={value} value={value}>{formatAnswerValue('gender', value, language)}</option>
                ))}
              </select>
              <select
                value={memMarital}
                onChange={(e) => setMemMarital(e.target.value as typeof memMarital)}
                className="p-2 border border-line rounded bg-paper text-neel"
              >
                <option value="unknown">{formatAnswerValue('maritalStatus', 'unknown', language)}</option>
                {(['single', 'married', 'widowed', 'divorced_or_separated'] as const).map((value) => (
                  <option key={value} value={value}>{formatAnswerValue('maritalStatus', value, language)}</option>
                ))}
              </select>
              <select
                value={memOccupation}
                onChange={(e) => setMemOccupation(e.target.value as typeof memOccupation)}
                className="p-2 border border-line rounded bg-paper text-neel"
              >
                <option value="unknown">{formatAnswerValue('occupation', 'unknown', language)}</option>
                {(['homemaker', 'student', 'farmer', 'salaried', 'street_vendor', 'retired_or_senior', 'other'] as const).map((value) => (
                  <option key={value} value={value}>{formatAnswerValue('occupation', value, language)}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button
                size="compact"
                variant="ghost"
                type="button"
                onClick={() => setShowMemberModal(false)}
              >
                {t.common.close}
              </Button>
              <Button size="compact" variant="primary" type="submit">
                {t.profile.saveMember}
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Sample Personas Fast-Loader for Testers */}
      <div className="pt-2 border-t border-line space-y-2">
        <span className="text-xs font-semibold text-ink-2 block">
          {t.profile.loadSamplePrompt}
        </span>
        <div className="flex flex-wrap gap-2">
          <Button
            size="compact"
            variant="secondary"
            icon={<GraduationCap />}
            onClick={() => onLoadSample('student')}
          >
            {SAMPLE_PERSONAS.student.displayName}
          </Button>
          <Button
            size="compact"
            variant="secondary"
            icon={<Tractor />}
            onClick={() => onLoadSample('farmer')}
          >
            {SAMPLE_PERSONAS.farmer.displayName}
          </Button>
          <Button
            size="compact"
            variant="secondary"
            icon={<Users />}
            onClick={() => onLoadSample('senior')}
          >
            {SAMPLE_PERSONAS.senior.displayName}
          </Button>
        </div>
      </div>

    </div>
  )
}
