'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface LeadFormProps {
  conversationId: string
  onClose: () => void
}

export function LeadForm({ conversationId, onClose }: LeadFormProps) {
  const [contactType, setContactType] = useState<'wechat' | 'phone'>('wechat')
  const [contactValue, setContactValue] = useState('')
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!contactValue.trim()) return
    setSubmitting(true)

    try {
      const res = await fetch(`/api/conversations/${conversationId}/lead`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactType, contactValue: contactValue.trim(), name: name.trim() || undefined }),
      })

      if (res.ok) {
        setSubmitted(true)
        setTimeout(onClose, 2000)
      }
    } catch {
      // silently fail
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
          <div className="text-4xl mb-3">🎉</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">提交成功</h3>
          <p className="text-sm text-gray-500">课程顾问会尽快与你联系！</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <h3 className="text-base font-semibold text-gray-900 mb-1">留下联系方式</h3>
        <p className="text-sm text-gray-500 mb-5">方便课程顾问为你安排试听课</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 联系方式类型 */}
          <div>
            <div className="mb-2 text-sm font-medium text-gray-700">联系方式</div>
            <div className="flex gap-2">
              {(['wechat', 'phone'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setContactType(type)}
                  className={cn(
                    'rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                    contactType === type
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  )}
                >
                  {type === 'wechat' ? '微信' : '手机号'}
                </button>
              ))}
            </div>
          </div>

          {/* 联系方式输入 */}
          <Input
            placeholder={contactType === 'wechat' ? '请输入微信号' : '请输入手机号'}
            value={contactValue}
            onChange={(e) => setContactValue(e.target.value)}
            className="bg-gray-50"
          />

          {/* 姓名（选填） */}
          <Input
            placeholder="姓名（选填）"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-gray-50"
          />

          <Button
            type="submit"
            disabled={!contactValue.trim() || submitting}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {submitting ? '提交中...' : '提交'}
          </Button>
        </form>

        <button
          onClick={onClose}
          className="mt-3 w-full text-center text-sm text-gray-400 hover:text-gray-600"
        >
          稍后再说
        </button>
      </div>
    </div>
  )
}
