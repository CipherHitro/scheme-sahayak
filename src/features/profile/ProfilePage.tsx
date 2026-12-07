import { useState, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { QuestionStep } from './QuestionStep'
import { ProfileReview } from './ProfileReview'
import { useJourney } from '../../app/journey-context'
import { SCHEMES_BY_ID, SCHEMES_DATASET } from '../../data/schemes'
import { getActiveQuestions } from '../../domain/question.defs'
import type { BeneficiaryProfile, FamilyMember } from '../../domain/profile.types'
import { SAMPLE_PERSONAS } from '../../data/personas'
import { useTranslation } from '../../i18n'

export function ProfilePage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { currentProfile, setCurrentProfile } = useJourney()
  const { t } = useTranslation()

  // Initialize draft profile answers from currentProfile if available
  const [answers, setAnswers] = useState<Partial<BeneficiaryProfile>>(() => {
    if (currentProfile) {
      return { ...currentProfile }
    }
    return {}
  })

  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(() => {
    return currentProfile?.familyMembers ? [...currentProfile.familyMembers] : []
  })

  const [currentIndex, setCurrentIndex] = useState(0)
  const [isReviewMode, setIsReviewMode] = useState(false)
  const [returnToReviewAfterEdit, setReturnToReviewAfterEdit] = useState(false)
  const [isVoiceFlowActive, setIsVoiceFlowActive] = useState(false)

  // Dynamically recompute active questions based on current answers and loaded schemes
  const activeQuestions = useMemo(() => {
    return getActiveQuestions(SCHEMES_DATASET, answers)
  }, [answers])

  const currentQuestion = activeQuestions[currentIndex]
  const totalQuestions = activeQuestions.length
  const isLastQuestion = currentIndex >= totalQuestions - 1

  const handleSelectAnswer = (val: unknown) => {
    if (!currentQuestion) return
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.field]: val,
    }))
  }

  const handleSelectAndAdvance = (val: unknown) => {
    if (!currentQuestion) return
    const nextAnswers: Partial<BeneficiaryProfile> = {
      ...answers,
      [currentQuestion.field]: val,
    }
    setAnswers(nextAnswers)

    if (returnToReviewAfterEdit) {
      setReturnToReviewAfterEdit(false)
      setIsReviewMode(true)
      setIsVoiceFlowActive(false)
      return
    }

    const nextQuestions = getActiveQuestions(SCHEMES_DATASET, nextAnswers)
    if (currentIndex >= nextQuestions.length - 1) {
      setIsReviewMode(true)
      setIsVoiceFlowActive(false)
    } else {
      setCurrentIndex((prev) => prev + 1)
    }
  }

  const handleNext = () => {
    if (returnToReviewAfterEdit) {
      setReturnToReviewAfterEdit(false)
      setIsReviewMode(true)
      return
    }

    if (isLastQuestion) {
      setIsReviewMode(true)
    } else {
      setCurrentIndex((prev) => Math.min(prev + 1, totalQuestions - 1))
    }
  }

  const handleBack = () => {
    if (returnToReviewAfterEdit) {
      setReturnToReviewAfterEdit(false)
      setIsReviewMode(true)
      return
    }

    if (currentIndex === 0) {
      const scheme = params.get('scheme')
      navigate(scheme ? `/consent?scheme=${encodeURIComponent(scheme)}` : '/consent')
    } else {
      setCurrentIndex((prev) => Math.max(prev - 1, 0))
    }
  }

  const handleEditQuestion = (index: number) => {
    setCurrentIndex(index)
    setIsReviewMode(false)
    setReturnToReviewAfterEdit(true)
  }

  const handleAddFamilyMember = (member: FamilyMember) => {
    setFamilyMembers((prev) => [...prev, member])
  }

  const handleRemoveFamilyMember = (memberId: string) => {
    setFamilyMembers((prev) => prev.filter((m) => m.id !== memberId))
  }

  const handleLoadSample = (key: 'student' | 'farmer' | 'senior') => {
    const persona = SAMPLE_PERSONAS[key]
    setAnswers({ ...persona })
    setFamilyMembers(persona.familyMembers ? [...persona.familyMembers] : [])
    setIsReviewMode(true)
  }

  const handleSubmitProfile = () => {
    // Build full validated BeneficiaryProfile
    const profile: BeneficiaryProfile = {
      id: currentProfile?.id ?? `citizen-${Date.now()}`,
      displayName: answers.displayName ?? t.common.applicant,
      isSynthetic: true,
      // PersonFacts
      age: answers.age ?? null,
      gender: answers.gender ?? 'unknown',
      maritalStatus: answers.maritalStatus ?? 'unknown',
      occupation: answers.occupation ?? 'unknown',
      educationLevel: answers.educationLevel ?? 'unknown',
      institutionType: answers.institutionType ?? 'unknown',
      disability: answers.disability ?? 'unknown',
      // HouseholdFacts
      district: answers.district ?? null,
      residenceState: answers.residenceState ?? 'unknown',
      category: answers.category ?? 'unknown',
      annualHouseholdIncome: answers.annualHouseholdIncome ?? 'unknown',
      ownsAgriculturalLand: answers.ownsAgriculturalLand ?? 'unknown',
      rationCardType: answers.rationCardType ?? 'unknown',
      familyMembers,
    }

    setCurrentProfile(profile)
    const scheme = params.get('scheme')
    navigate(scheme && SCHEMES_BY_ID.has(scheme) ? `/schemes/${scheme}` : '/results')
  }

  return (
    <AppShell
      bottomAction={
        isReviewMode ? (
          <Button
            fullWidth
            size="large"
            variant="primary"
            icon={<ArrowRight />}
            onClick={handleSubmitProfile}
          >
            {t.profile.viewResultsBtn}
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-6">
        {isReviewMode ? (
          <ProfileReview
            questions={activeQuestions}
            answers={answers}
            familyMembers={familyMembers}
            onEditQuestion={handleEditQuestion}
            onAddFamilyMember={handleAddFamilyMember}
            onRemoveFamilyMember={handleRemoveFamilyMember}
            onLoadSample={handleLoadSample}
          />
        ) : currentQuestion ? (
          <QuestionStep
            key={currentQuestion.field}
            question={currentQuestion}
            currentNumber={currentIndex + 1}
            totalQuestions={totalQuestions}
            value={answers[currentQuestion.field as keyof BeneficiaryProfile]}
            onSelectAnswer={handleSelectAnswer}
            onSelectAndAdvance={handleSelectAndAdvance}
            onNext={handleNext}
            onBack={handleBack}
            isLastQuestion={isLastQuestion}
            isVoiceModalOpen={isVoiceFlowActive}
            onVoiceModalOpenChange={setIsVoiceFlowActive}
          />
        ) : (
          <div className="text-center py-8">
            <Button
              size="default"
              variant="primary"
              onClick={() => setIsReviewMode(true)}
            >
              {t.profile.reviewProfileBtn}
            </Button>
          </div>
        )}
      </div>
    </AppShell>
  )
}
