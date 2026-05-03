'use client'

import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface FaqFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  initialData?: {
    id: string
    question: string
    answer: string
    category: string
  }
}

interface FaqFormData {
  question: string
  answer: string
  category: string
}

const emptyForm: FaqFormData = {
  question: '',
  answer: '',
  category: 'general',
}

export function FaqForm({ open, onOpenChange, onSuccess, initialData }: FaqFormProps) {
  const [form, setForm] = useState<FaqFormData>(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const isEdit = !!initialData

  useEffect(() => {
    if (initialData) {
      setForm({
        question: initialData.question,
        answer: initialData.answer,
        category: initialData.category,
      })
    } else {
      setForm(emptyForm)
    }
  }, [initialData, open])

  function updateField(key: keyof FaqFormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.question || !form.answer) return
    setSubmitting(true)

    try {
      const url = isEdit ? `/api/faqs/${initialData!.id}` : '/api/faqs'
      const method = isEdit ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (res.ok) {
        setForm(emptyForm)
        onOpenChange(false)
        onSuccess()
      }
    } catch {
      // handle error
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? '编辑常见问题' : '新增常见问题'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              问题 <span className="text-red-500">*</span>
            </label>
            <Input
              placeholder="例：报名条件是什么？"
              value={form.question}
              onChange={(e) => updateField('question', e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              标准回答 <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              placeholder="输入标准回答内容..."
              className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
              value={form.answer}
              onChange={(e) => updateField('answer', e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              分类
            </label>
            <Select value={form.category} onValueChange={(v) => updateField('category', v ?? 'general')}>
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="选择分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">综合问题</SelectItem>
                <SelectItem value="price">价格相关</SelectItem>
                <SelectItem value="schedule">上课安排</SelectItem>
                <SelectItem value="refund">退费政策</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {submitting ? '保存中...' : '保存'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
