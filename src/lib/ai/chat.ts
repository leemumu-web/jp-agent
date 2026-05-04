import OpenAI from 'openai'
import { buildSystemPrompt } from './prompts'
import type { ChatMessage } from '@/types'

const client = new OpenAI({
  baseURL: process.env.OPENAI_BASE_URL || 'https://api.deepseek.com',
})

interface StreamChatParams {
  messages: ChatMessage[]
  institution: {
    name: string
    aiPersonality: string
    leadCapturePrompt: string
  }
  courses: Array<{
    name: string
    priceDisplay: string
    targetAudience: string
    duration: string
    description: string
    classSize?: string | null
    schedule?: string | null
  }>
  faqs: Array<{ question: string; answer: string }>
}

export type ChatChunk =
  | { type: 'text'; content: string }
  | { type: 'extract'; content: Record<string, unknown> }
  | { type: 'leadCapture'; content: boolean }

export async function* streamChat(
  params: StreamChatParams
): AsyncGenerator<ChatChunk> {
  const { messages, institution, courses, faqs } = params

  const systemPrompt = buildSystemPrompt({ institution, courses, faqs })

  const stream = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'deepseek-chat',
    max_tokens: 1024,
    stream: true,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    ],
  })

  let fullContent = ''

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content
    if (delta) {
      fullContent += delta
      yield { type: 'text', content: delta }
    }
  }

  // Extract [EXTRACT] marker
  const extractMatch = fullContent.match(/\[EXTRACT\](\{.*?\})/)
  if (extractMatch) {
    try {
      const info = JSON.parse(extractMatch[1])
      yield { type: 'extract', content: info }
    } catch {
      // malformed JSON, skip
    }
  }

  // Detect [LEAD_CAPTURE] marker
  if (fullContent.includes('[LEAD_CAPTURE]')) {
    yield { type: 'leadCapture', content: true }
  }
}
