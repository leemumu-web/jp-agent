import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { db } from '@/lib/db'
import { calculateLeadScore } from '@/lib/ai/scorer'
import { generateFollowUpScript } from '@/lib/ai/followup'
import { mergeExtractedInfo } from '@/lib/ai/extractor'
import type { UserProfile } from '@/types'

const client = new Anthropic()

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { contactType, contactValue, name } = await req.json()

  // Get conversation and messages
  const conversation = await db.conversation.findUniqueOrThrow({
    where: { id },
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
      institution: { include: { courses: true } },
    },
  })

  // Aggregate user profile from all message extractedInfo
  let profile: UserProfile = {}
  for (const msg of conversation.messages) {
    if (msg.extractedInfo) {
      try {
        const info = JSON.parse(msg.extractedInfo)
        profile = mergeExtractedInfo(profile, info)
      } catch {
        // skip malformed JSON
      }
    }
  }

  // Calculate score
  const userMsgCount = conversation.messages.filter(
    (m) => m.role === 'user'
  ).length
  const scoreResult = calculateLeadScore(profile, userMsgCount)

  // Match recommended course by target audience overlap
  const courses = conversation.institution.courses
  let recommended = courses.find((c) => c.isFeatured) || courses[0]
  let bestOverlap = 0
  for (const course of courses) {
    const tags = course.targetAudience.split(/[,，、\s]+/).filter(Boolean)
    const profileWords = [
      profile.grade,
      profile.major,
      profile.foundation,
      profile.targetExam,
    ]
      .filter(Boolean)
      .join(' ')
    const overlap = tags.filter((t) => profileWords.includes(t)).length
    if (overlap > bestOverlap) {
      bestOverlap = overlap
      recommended = course
    }
  }
  // Fallback: foundation-based heuristic
  if (bestOverlap === 0) {
    if (profile.foundation === '差' || profile.foundation === '较弱') {
      recommended = courses.find((c) => c.name.includes('基础')) || recommended
    } else if (profile.urgency === 'high') {
      recommended = courses.find((c) => c.name.includes('VIP')) || recommended
    }
  }
  const matchScore = bestOverlap > 0 ? Math.min(60 + bestOverlap * 15, 98) : 70

  // Generate summary
  const userMessages = conversation.messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
  let summary = ''
  try {
    const summaryRes = await client.messages.create({
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
      max_tokens: 200,
      messages: [
        {
          role: 'user',
          content: `请根据以下用户咨询对话，用1-2句话概括该学员的核心需求（不超过100字），只输出概括内容，不要加前缀：\n${userMessages.join('\n')}`,
        },
      ],
    })
    const textBlocks = summaryRes.content.filter((b): b is Anthropic.TextBlock => b.type === 'text')
    summary = textBlocks.map((b) => b.text).join('')
  } catch {
    summary = userMessages.slice(0, 3).join('；').slice(0, 200)
  }

  // Generate follow-up script
  let followUpScript = ''
  try {
    followUpScript = await generateFollowUpScript({
      profile,
      summary,
      recommendedCourse: recommended.name,
      coursePrice: recommended.priceDisplay,
      userName: name,
    })
  } catch (error) {
    console.error('Follow-up script generation failed:', error)
    followUpScript = ''
  }

  // Create lead
  const lead = await db.lead.create({
    data: {
      institutionId: conversation.institutionId,
      conversationId: id,
      contactType,
      contactValue,
      name,
      grade: profile.grade,
      major: profile.major,
      targetExam: profile.targetExam,
      province: profile.province,
      studyTimePerWeek: profile.studyTimePerWeek,
      foundation: profile.foundation,
      budget: profile.budget,
      trialInterest: profile.trialInterest || false,
      score: scoreResult.score,
      scoreLevel: scoreResult.level,
      recommendedCourseId: recommended.id,
      recommendedCourseName: recommended.name,
      matchScore,
      summary,
      followUpScript,
    },
  })

  // Update conversation status
  await db.conversation.update({
    where: { id },
    data: { status: 'captured' },
  })

  return NextResponse.json({
    leadId: lead.id,
    score: scoreResult.score,
    level: scoreResult.level,
  })
}
