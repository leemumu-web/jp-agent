import { cn } from '@/lib/utils'
import { scoreLevelLabelMap, statusLabelMap } from '@/lib/labels'

export function ScoreBadge({ score, level }: { score: number; level: string }) {
  const label = scoreLevelLabelMap[level] || level
  const colorMap: Record<string, string> = {
    high: 'bg-red-50 text-red-700 border-red-200',
    medium: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    low: 'bg-green-50 text-green-700 border-green-200',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        colorMap[level] || colorMap.low
      )}
    >
      {score}分 · {label}
    </span>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const label = statusLabelMap[status] || status
  const colorMap: Record<string, string> = {
    new: 'bg-blue-50 text-blue-700 border-blue-200',
    contacted: 'bg-purple-50 text-purple-700 border-purple-200',
    converted: 'bg-green-50 text-green-700 border-green-200',
    lost: 'bg-gray-50 text-gray-500 border-gray-200',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        colorMap[status] || colorMap.new
      )}
    >
      {label}
    </span>
  )
}
