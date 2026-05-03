import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { streamChat } from '@/lib/ai/chat'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { content } = await req.json()

  // Save user message
  await db.message.create({
    data: { conversationId: id, role: 'user', content },
  })

  // Get conversation history
  const messages = await db.message.findMany({
    where: { conversationId: id },
    orderBy: { createdAt: 'asc' },
  })

  // Get institution data
  const conversation = await db.conversation.findUniqueOrThrow({
    where: { id },
    include: { institution: true },
  })

  const courses = await db.course.findMany({
    where: { institutionId: conversation.institutionId },
  })

  const faqs = await db.fAQ.findMany({
    where: { institutionId: conversation.institutionId },
  })

  // SSE streaming response
  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      let assistantContent = ''
      let extractedInfo: Record<string, unknown> = {}
      let showLeadCapture = false

      const send = (data: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
      }

      try {
        for await (const chunk of streamChat({
          messages: messages.map((m) => ({
            role: m.role as 'user' | 'assistant',
            content: m.content,
          })),
          institution: conversation.institution,
          courses,
          faqs,
        })) {
          if (chunk.type === 'text') {
            assistantContent += chunk.content
            send({ type: 'text', content: chunk.content })
          } else if (chunk.type === 'extract') {
            extractedInfo = chunk.content
            send({ type: 'extraction', data: extractedInfo })
          } else if (chunk.type === 'leadCapture') {
            showLeadCapture = true
            send({ type: 'leadCapture' })
          }
        }

        // Save AI response (strip markers)
        const cleanContent = assistantContent
          .replace(/\[EXTRACT\]\{.*?\}/g, '')
          .replace(/\[LEAD_CAPTURE\]/g, '')
          .trim()

        await db.message.create({
          data: {
            conversationId: id,
            role: 'assistant',
            content: cleanContent,
            extractedInfo:
              Object.keys(extractedInfo).length > 0
                ? JSON.stringify(extractedInfo)
                : null,
          },
        })

        send({ type: 'done', leadCaptureSuggested: showLeadCapture })
      } catch (error) {
        console.error('Chat stream error:', error)
        send({
          type: 'error',
          content: '抱歉，我暂时无法回答，请稍后再试。',
        })
      }

      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
