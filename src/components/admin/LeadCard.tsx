import Link from 'next/link'
import { ScoreBadge, StatusBadge } from './ScoreBadge'
import { formatDate, contactTypeLabelMap } from '@/lib/labels'

interface LeadCardProps {
  id: string
  name: string | null
  contactType: string | null
  contactValue: string | null
  recommendedCourseName: string | null
  score: number
  scoreLevel: string
  status: string
  createdAt: string
}

export function LeadCard(lead: LeadCardProps) {
  const contactLabel = lead.contactValue
    ? `${contactTypeLabelMap[lead.contactType || ''] || ''} ${lead.contactValue}`.trim()
    : '—'

  return (
    <Link
      href={`/admin/leads/${lead.id}`}
      className="block rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-900">
          {lead.name || '未填写姓名'}
        </span>
        <ScoreBadge score={lead.score} level={lead.scoreLevel} />
      </div>

      <div className="space-y-1.5 text-xs text-gray-500">
        <div className="flex justify-between">
          <span>意向课程</span>
          <span className="text-gray-700">{lead.recommendedCourseName || '—'}</span>
        </div>
        <div className="flex justify-between">
          <span>联系方式</span>
          <span className="text-gray-700">{contactLabel}</span>
        </div>
        <div className="flex justify-between">
          <span>创建时间</span>
          <span className="text-gray-700">{formatDate(lead.createdAt)}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <StatusBadge status={lead.status} />
      </div>
    </Link>
  )
}
