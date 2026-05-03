'use client'

import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface CourseFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  initialData?: {
    id: string
    name: string
    price: number
    priceDisplay: string
    description: string
    targetAudience: string
    duration: string
    classSize: string | null
    schedule: string | null
    isFeatured: boolean
  }
}

interface CourseFormData {
  name: string
  price: string
  priceDisplay: string
  description: string
  targetAudience: string
  duration: string
  classSize: string
  schedule: string
  isFeatured: boolean
}

const emptyForm: CourseFormData = {
  name: '',
  price: '',
  priceDisplay: '',
  description: '',
  targetAudience: '',
  duration: '',
  classSize: '',
  schedule: '',
  isFeatured: false,
}

function FormField({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
    </div>
  )
}

export function CourseForm({ open, onOpenChange, onSuccess, initialData }: CourseFormProps) {
  const [form, setForm] = useState<CourseFormData>(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const isEdit = !!initialData

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name,
        price: String(initialData.price),
        priceDisplay: initialData.priceDisplay,
        description: initialData.description,
        targetAudience: initialData.targetAudience,
        duration: initialData.duration,
        classSize: initialData.classSize || '',
        schedule: initialData.schedule || '',
        isFeatured: initialData.isFeatured,
      })
    } else {
      setForm(emptyForm)
    }
  }, [initialData, open])

  function updateField(key: keyof CourseFormData, value: string | boolean) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.price || !form.priceDisplay || !form.description || !form.targetAudience || !form.duration) {
      return
    }
    setSubmitting(true)

    const body = {
      ...form,
      price: parseInt(form.price, 10),
      classSize: form.classSize || null,
      schedule: form.schedule || null,
    }

    try {
      const url = isEdit ? `/api/courses/${initialData!.id}` : '/api/courses'
      const method = isEdit ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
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
          <DialogTitle>{isEdit ? '编辑课程' : '新增课程'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="课程名称" required>
            <Input
              placeholder="例：基础强化班"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="价格（分）" required>
              <Input
                type="number"
                placeholder="598000"
                value={form.price}
                onChange={(e) => updateField('price', e.target.value)}
              />
            </FormField>
            <FormField label="价格显示" required>
              <Input
                placeholder="¥5,980"
                value={form.priceDisplay}
                onChange={(e) => updateField('priceDisplay', e.target.value)}
              />
            </FormField>
          </div>

          <FormField label="课程描述" required>
            <textarea
              rows={3}
              placeholder="简述课程内容和目标..."
              className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
            />
          </FormField>

          <FormField label="适合人群" required>
            <Input
              placeholder="例：零基础或基础薄弱的专升本考生"
              value={form.targetAudience}
              onChange={(e) => updateField('targetAudience', e.target.value)}
            />
          </FormField>

          <FormField label="课程时长" required>
            <Input
              placeholder="例：6个月"
              value={form.duration}
              onChange={(e) => updateField('duration', e.target.value)}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="班型">
              <Input
                placeholder="例：20人小班"
                value={form.classSize}
                onChange={(e) => updateField('classSize', e.target.value)}
              />
            </FormField>
            <FormField label="上课时间">
              <Input
                placeholder="例：周六日全天"
                value={form.schedule}
                onChange={(e) => updateField('schedule', e.target.value)}
              />
            </FormField>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isFeatured"
              checked={form.isFeatured}
              onChange={(e) => updateField('isFeatured', e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
            <label htmlFor="isFeatured" className="text-sm text-gray-700">
              设为主推课程
            </label>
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
