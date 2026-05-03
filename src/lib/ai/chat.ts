import Anthropic from '@anthropic-ai/sdk'
import { buildSystemPrompt } from './prompts'
import type { ChatMessage } from '@/types'

const client = new Anthropic()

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

  const stream = client.messages.stream({
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: systemPrompt,
    messages: messages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  })

  let fullContent = ''

  for await (const event of stream) {
    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'text_delta'
    ) {
      fullContent += event.delta.text
      yield { type: 'text', content: event.delta.text }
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
