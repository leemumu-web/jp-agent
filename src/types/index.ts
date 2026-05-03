export interface UserProfile {
  grade?: string
  major?: string
  targetExam?: string
  province?: string
  foundation?: string
  studyTimePerWeek?: string
  budget?: string
  trialInterest?: boolean
  contactIntent?: boolean
  urgency?: 'high' | 'medium' | 'low'
}

export interface ExtractedInfo extends UserProfile {}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface LeadScore {
  score: number
  level: 'high' | 'medium' | 'low'
  breakdown: {
    infoCompleteness: number
    intentSignals: number
    interactionDepth: number
    budgetMatch: number
  }
}

export interface CourseMatch {
  courseId: string
  courseName: string
  matchScore: number
  reason: string
}
