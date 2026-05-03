import type { UserProfile, LeadScore } from '@/types'

export function calculateLeadScore(
  profile: UserProfile,
  userMessageCount: number
): LeadScore {
  const infoFields = [
    'grade',
    'major',
    'targetExam',
    'province',
    'foundation',
    'studyTimePerWeek',
    'budget',
  ]
  const filledCount = infoFields.filter(
    (f) => (profile as Record<string, unknown>)[f]
  ).length
  const infoCompleteness = Math.round((filledCount / infoFields.length) * 30)

  let intentSignals = 0
  if (profile.trialInterest) intentSignals += 10
  if (profile.contactIntent) intentSignals += 15

  let interactionDepth = 0
  if (userMessageCount >= 10) interactionDepth = 20
  else if (userMessageCount >= 6) interactionDepth = 15
  else if (userMessageCount >= 3) interactionDepth = 10
  else interactionDepth = 5

  const budgetMatch = profile.budget ? 10 : 0

  const score = Math.min(
    infoCompleteness + intentSignals + interactionDepth + budgetMatch,
    100
  )

  const level: LeadScore['level'] =
    score >= 80 ? 'high' : score >= 50 ? 'medium' : 'low'

  return {
    score,
    level,
    breakdown: {
      infoCompleteness,
      intentSignals,
      interactionDepth,
      budgetMatch,
    },
  }
}
