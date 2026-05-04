'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Copy, ArrowLeft, Check, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScoreBadge } from '@/components/admin/ScoreBadge'
import {
  scoreLevelLabelMap,
  statusLabelMap,
  formatDate,
  contactTypeLabelMap,
} from '@/lib/labels'

interface Lead {
  id: string
  name: string | null
  contactType: string | null
  contactValue: string | null
  grade: string | null
  major: string | null
  targetExam: string | null
  province: string | null
  studyTimePerWeek: string | null
  foundation: string | null
  budget: string | null
  trialInterest: boolean | null
  score: number
  scoreLevel: string
  status: string
  recommendedCourseId: string | null
  recommendedCourseName: string | null
  matchScore: number | null
  summary: string | null
  followUpScript: string | null
  createdAt: string
  updatedAt: string
  conversation: {
    createdAt: string
    source: string | null
    messages: { id: string; role: string; content: string; createdAt: string }[]
  }
}

const profileFieldMap: Record<string, string> = {
  grade: '年级',
  major: '专业',
  targetExam: '目标考试',
  province: '省份',
  foundation: '基础水平',
  studyTimePerWeek: '每周学习时间',
  budget: '预算',
}

export default function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const router = useRouter()
  const [lead, setLead] = useState<Lead | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [showConversation, setShowConversation] = useState(false)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    params.then(({ id }) => {
      fetch(`/api/leads/${id}`)
        .then((res) => res.json())
        .then((data) => {
          setLead(data)
          setLoading(false)
        })
    })
  }, [params])

  function handleCopyScript() {
    if (!lead?.followUpScript) return
    navigator.clipboard.writeText(lead.followUpScript).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  async function handleStatusChange(newStatus: string) {
    if (!lead || updating) return
    setUpdating(true)
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        const updated = await res.json()
        setLead({ ...lead, status: updated.status })
      } else {
        alert('状态更新失败，请重试')
      }
    } catch {
      alert('网络错误，请重试')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        加载中...
      </div>
    )
  }

  if (!lead) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="text-4xl mb-3">❌</div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">线索未找到</h3>
        <Button variant="ghost" onClick={() => router.push('/admin')} className="mt-2">
          返回线索列表
        </Button>
      </div>
    )
  }

  return (
    <div>
      {/* 页头 */}
      <div className="mb-6 flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => router.push('/admin')}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            线索详情 — {lead.name || '未填写姓名'}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {formatDate(lead.createdAt)} 创建
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <select
              value={lead.status}
              disabled={updating}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="appearance-none cursor-pointer rounded-md border border-gray-200 bg-white px-3 py-1.5 pr-8 text-sm font-medium text-gray-700 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              <option value="new">待跟进</option>
              <option value="contacted">已联系</option>
              <option value="converted">已转化</option>
              <option value="lost">无效线索</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
          <ScoreBadge score={lead.score} level={lead.scoreLevel} />
        </div>
      </div>

      <div className="space-y-6">
        {/* 用户画像 */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-gray-900">
              用户画像
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="divide-y divide-gray-100">
              {Object.entries(profileFieldMap).map(([key, label]) => {
                const value = lead[key as keyof Lead]
                if (!value && value !== 0) return null
                return (
                  <div key={key} className="flex items-start gap-4 py-2.5">
                    <span className="w-28 shrink-0 text-sm font-medium text-gray-500">
                      {label}
                    </span>
                    <span className="text-sm text-gray-900">{String(value)}</span>
                  </div>
                )
              })}
              {lead.trialInterest && (
                <div className="flex items-start gap-4 py-2.5">
                  <span className="w-28 shrink-0 text-sm font-medium text-gray-500">
                    试听意向
                  </span>
                  <Badge className="bg-green-50 text-green-700 border-green-200">
                    有意向
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 意向评分 */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-gray-900">
              意向评分
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center gap-4 mb-4">
              <div className="text-4xl font-bold text-gray-900">{lead.score}</div>
              <div className="flex-1">
                <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      lead.scoreLevel === 'high'
                        ? 'bg-red-500'
                        : lead.scoreLevel === 'medium'
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                    }`}
                    style={{ width: `${lead.score}%` }}
                  />
                </div>
              </div>
              <Badge
                className={`text-sm ${
                  lead.scoreLevel === 'high'
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : lead.scoreLevel === 'medium'
                      ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                      : 'bg-green-50 text-green-700 border-green-200'
                }`}
              >
                {scoreLevelLabelMap[lead.scoreLevel]}
              </Badge>
            </div>
            <div className="grid grid-cols-4 gap-3 text-center">
              <div className="rounded-lg bg-gray-50 p-3">
                <div className="text-lg font-bold text-gray-900">
                  {lead.conversation.messages.filter((m) => m.role === 'user').length}
                </div>
                <div className="text-xs text-gray-500">用户消息</div>
              </div>
              <div className="rounded-lg bg-gray-50 p-3">
                <div className="text-lg font-bold text-gray-900">
                  {lead.matchScore || '—'}
                </div>
                <div className="text-xs text-gray-500">课程匹配度</div>
              </div>
              <div className="rounded-lg bg-gray-50 p-3">
                <div className="text-sm font-bold text-gray-900">
                  {lead.recommendedCourseName || '—'}
                </div>
                <div className="text-xs text-gray-500">推荐课程</div>
              </div>
              <div className="rounded-lg bg-gray-50 p-3">
                <div className="text-sm font-bold text-gray-900">
                  {lead.contactValue
                    ? `${contactTypeLabelMap[lead.contactType || ''] || ''} ${lead.contactValue}`.trim()
                    : '—'}
                </div>
                <div className="text-xs text-gray-500">联系方式</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI 摘要 */}
        {lead.summary && (
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-gray-900">
                AI 对话摘要
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="rounded-lg bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
                {lead.summary}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 跟进话术 */}
        {lead.followUpScript && (
          <Card className="bg-white shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold text-gray-900">
                  跟进话术
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyScript}
                  className="gap-1.5"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      已复制
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      复制话术
                    </>
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="rounded-lg bg-blue-50 p-4 text-sm leading-relaxed text-blue-900 whitespace-pre-wrap">
                {lead.followUpScript}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 完整对话 */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold text-gray-900">
                完整对话
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowConversation((v) => !v)}
              >
                {showConversation ? '收起' : '展开'}
              </Button>
            </div>
          </CardHeader>
          {showConversation && (
            <CardContent className="pt-0">
              <div className="space-y-3">
                {lead.conversation.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'rounded-br-sm bg-blue-600 text-white'
                          : 'rounded-tl-sm bg-gray-100 text-gray-800'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {lead.conversation.messages.length === 0 && (
                  <div className="py-8 text-center text-sm text-gray-400">
                    暂无对话记录
                  </div>
                )}
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )
}
