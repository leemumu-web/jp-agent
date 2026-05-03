'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageBubble } from './MessageBubble'
import { ChatInput } from './ChatInput'
import { LeadForm } from './LeadForm'
import { TypingIndicator } from './TypingIndicator'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

interface ChatWindowProps {
  conversationId: string
  welcomeMsg?: string
}

export function ChatWindow({ conversationId, welcomeMsg }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>(() => {
    if (welcomeMsg) {
      return [{ id: 'welcome', role: 'assistant', content: welcomeMsg }]
    }
    return []
  })
  const [isStreaming, setIsStreaming] = useState(false)
  const [showLeadForm, setShowLeadForm] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend(content: string) {
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content }
    setMessages((prev) => [...prev, userMsg])
    setIsStreaming(true)

    const assistantId = crypto.randomUUID()
    setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', content: '' }])

    try {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let assistantContent = ''
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop() || ''

        for (const part of parts) {
          const line = part.split('\n').find((l) => l.startsWith('data: '))
          if (!line) continue
          try {
            const data = JSON.parse(line.slice(6))
            if (data.type === 'text') {
              assistantContent += data.content
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: assistantContent } : m
                )
              )
            } else if (data.type === 'leadCapture') {
              setShowLeadForm(true)
            }
          } catch {
            // skip malformed SSE
          }
        }
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: '抱歉，暂时无法回答，请稍后再试。' }
            : m
        )
      )
    } finally {
      setIsStreaming(false)
    }
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-gray-50">
      {/* 顶部品牌栏 */}
      <div className="shrink-0 bg-blue-600 text-white px-4 py-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-lg">
          🎓
        </div>
        <div>
          <div className="text-sm font-semibold">启航专升本教育</div>
          <div className="text-xs text-blue-100">AI 学习顾问在线</div>
        </div>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isStreaming && messages[messages.length - 1]?.role === 'assistant' && !messages[messages.length - 1].content && (
          <TypingIndicator />
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 输入区 */}
      <ChatInput onSend={handleSend} disabled={isStreaming} />

      {/* 留资浮层 */}
      {showLeadForm && (
        <LeadForm
          conversationId={conversationId}
          onClose={() => setShowLeadForm(false)}
        />
      )}
    </div>
  )
}
