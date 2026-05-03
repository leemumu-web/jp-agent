'use client'

import { useEffect, useState } from 'react'
import { ChatWindow } from '@/components/chat/ChatWindow'

export default function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [welcomeMsg, setWelcomeMsg] = useState<string>('')

  useEffect(() => {
    params.then(({ id }) => {
      // Create conversation with institutionId from URL
      fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ institutionId: id }),
      })
        .then((res) => res.json())
        .then((data) => {
          setConversationId(data.id)
          if (data.welcomeMsg) setWelcomeMsg(data.welcomeMsg)
        })
    })
  }, [params])

  if (!conversationId) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-gray-50">
        <div className="text-center text-gray-400">
          <div className="mb-2 text-3xl">💬</div>
          <div className="text-sm">正在加载咨询...</div>
        </div>
      </div>
    )
  }

  return <ChatWindow conversationId={conversationId} welcomeMsg={welcomeMsg} />
}
