import type { ExtractedInfo, UserProfile } from '@/types'

export function mergeExtractedInfo(
  existing: UserProfile,
  extracted: ExtractedInfo
): UserProfile {
  const merged = { ...existing }
  for (const [key, value] of Object.entries(extracted)) {
    if (
      value !== undefined &&
      value !== null &&
      value !== '' &&
      !(key in merged && merged[key as keyof UserProfile] !== undefined)
    ) {
      ;(merged as Record<string, unknown>)[key] = value
    }
  }
  return merged
}

export function getInfoCompleteness(profile: UserProfile): number {
  const fields = [
    'grade',
    'major',
    'targetExam',
    'province',
    'foundation',
    'studyTimePerWeek',
    'budget',
  ]
  const filled = fields.filter((f) => (profile as Record<string, unknown>)[f]).length
  return Math.round((filled / fields.length) * 100)
}
