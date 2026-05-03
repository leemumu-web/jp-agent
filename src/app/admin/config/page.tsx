'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface InstitutionData {
  id: string
  name: string
  description: string
  contactInfo: string
  address: string
  aiPersonality: string
  welcomeMsg: string
  leadCapturePrompt: string
  _count: {
    leads: number
    courses: number
    faqs: number
    conversations: number
  }
}

export default function ConfigPage() {
  const [data, setData] = useState<InstitutionData | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [personality, setPersonality] = useState('friendly')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch('/api/institution')
      .then((res) => res.json())
      .then((d) => {
        setData(d)
        setForm({
          name: d.name || '',
          description: d.description || '',
          contactInfo: d.contactInfo || '',
          address: d.address || '',
          welcomeMsg: d.welcomeMsg || '',
          leadCapturePrompt: d.leadCapturePrompt || '',
        })
        setPersonality(d.aiPersonality || 'friendly')
      })
  }, [])

  function updateField(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSave() {
    setSaving(true)
    setSaved(false)
    try {
      const res = await fetch('/api/institution', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, aiPersonality: personality }),
      })
      if (res.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } finally {
      setSaving(false)
    }
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        加载中...
      </div>
    )
  }

  const stats = [
    { label: '总线索数', value: String(data._count.leads), icon: '📋' },
    { label: '课程数量', value: String(data._count.courses), icon: '📚' },
    { label: 'FAQ 数量', value: String(data._count.faqs), icon: '❓' },
    { label: '总对话数', value: String(data._count.conversations), icon: '💬' },
  ]

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">系统设置</h1>
          <p className="mt-1 text-sm text-gray-500">
            管理机构信息、AI 咨询配置和留资话术
          </p>
        </div>
        <Button
          className="bg-blue-600 hover:bg-blue-700"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? '保存中...' : saved ? '已保存' : '保存设置'}
        </Button>
      </div>

      <div className="space-y-6">
        {/* 机构信息 */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-gray-900">
              机构信息
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">机构名称</label>
              <Input value={form.name || ''} onChange={(e) => updateField('name', e.target.value)} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">机构简介</label>
              <textarea
                rows={2}
                className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
                value={form.description || ''}
                onChange={(e) => updateField('description', e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">联系电话</label>
                <Input value={form.contactInfo || ''} onChange={(e) => updateField('contactInfo', e.target.value)} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">机构地址</label>
                <Input value={form.address || ''} onChange={(e) => updateField('address', e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI 咨询设置 */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-gray-900">
              AI 咨询设置
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">AI 性格</label>
              <Select value={personality} onValueChange={(v: string | null) => setPersonality(v ?? 'friendly')}>
                <SelectTrigger className="w-48 bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="friendly">友好亲切</SelectItem>
                  <SelectItem value="professional">专业严谨</SelectItem>
                  <SelectItem value="strict">简洁直接</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">欢迎语</label>
              <textarea
                rows={3}
                className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
                value={form.welcomeMsg || ''}
                onChange={(e) => updateField('welcomeMsg', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">留资引导话术</label>
              <textarea
                rows={2}
                className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
                value={form.leadCapturePrompt || ''}
                onChange={(e) => updateField('leadCapturePrompt', e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* 数据概况 */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-gray-900">
              数据概况
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-4 gap-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center gap-3 rounded-lg border border-gray-100 p-4"
                >
                  <span className="text-2xl">{stat.icon}</span>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-xs text-gray-500">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
