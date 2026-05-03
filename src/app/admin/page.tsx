'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Search, Plus, Eye, Pencil, Trash2, MessageSquarePlus } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ScoreBadge, StatusBadge } from '@/components/admin/ScoreBadge'
import { formatDate, contactTypeLabelMap } from '@/lib/labels'

interface Lead {
  id: string
  name: string | null
  contactType: string | null
  contactValue: string | null
  recommendedCourseName: string | null
  budget: string | null
  score: number
  scoreLevel: string
  status: string
  createdAt: string
  conversation?: { createdAt: string; source?: string | null }
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [levelFilter, setLevelFilter] = useState('all')

  useEffect(() => {
    fetchLeads()
  }, [statusFilter, levelFilter])

  async function fetchLeads() {
    setLoading(true)
    const params = new URLSearchParams()
    if (statusFilter !== 'all') params.set('status', statusFilter)
    if (levelFilter !== 'all') params.set('level', levelFilter)
    if (search) params.set('search', search)

    const res = await fetch(`/api/leads?${params}`)
    const data = await res.json()
    setLeads(data)
    setLoading(false)
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    fetchLeads()
  }

  function formatContact(lead: Lead) {
    if (!lead.contactValue) return '—'
    const type = contactTypeLabelMap[lead.contactType || ''] || lead.contactType
    return `${type || ''} ${lead.contactValue}`.trim()
  }

  return (
    <div>
      {/* 页面标题 */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">线索管理</h1>
        <p className="mt-1 text-sm text-gray-500">
          管理潜在客户信息、联系方式、预算和跟进状态
        </p>
      </div>

      {/* 操作栏 */}
      <div className="mb-4 flex items-center gap-3">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="搜索姓名、手机号、课程意向或备注"
            className="pl-9 bg-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>

        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? 'all')}>
          <SelectTrigger className="w-32 bg-white">
            <SelectValue placeholder="跟进状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部状态</SelectItem>
            <SelectItem value="new">待跟进</SelectItem>
            <SelectItem value="contacted">已联系</SelectItem>
            <SelectItem value="converted">已转化</SelectItem>
            <SelectItem value="lost">无效线索</SelectItem>
          </SelectContent>
        </Select>

        <Select value={levelFilter} onValueChange={(v) => setLevelFilter(v ?? 'all')}>
          <SelectTrigger className="w-32 bg-white">
            <SelectValue placeholder="意向等级" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部等级</SelectItem>
            <SelectItem value="high">高意向</SelectItem>
            <SelectItem value="medium">中意向</SelectItem>
            <SelectItem value="low">低意向</SelectItem>
          </SelectContent>
        </Select>

        <Button className="bg-blue-600 hover:bg-blue-700 ml-auto">
          <Plus className="mr-1.5 h-4 w-4" />
          新增线索
        </Button>
      </div>

      {/* 表格卡片 */}
      <Card className="bg-white shadow-sm">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-20 text-gray-400">
              加载中...
            </div>
          ) : leads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="text-4xl mb-3">📋</div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">
                暂无线索数据
              </h3>
              <p className="text-sm text-gray-500">
                你可以点击右上角的「新增线索」录入第一条客户线索
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/80">
                  <TableHead className="font-semibold text-gray-700">客户姓名</TableHead>
                  <TableHead className="font-semibold text-gray-700">意向课程</TableHead>
                  <TableHead className="font-semibold text-gray-700">联系方式</TableHead>
                  <TableHead className="font-semibold text-gray-700">预算</TableHead>
                  <TableHead className="font-semibold text-gray-700">意向评分</TableHead>
                  <TableHead className="font-semibold text-gray-700">跟进状态</TableHead>
                  <TableHead className="font-semibold text-gray-700">创建时间</TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map((lead) => (
                  <TableRow key={lead.id} className="hover:bg-gray-50/50">
                    <TableCell className="font-medium text-gray-900">
                      {lead.name || '未填写'}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {lead.recommendedCourseName || '—'}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {formatContact(lead)}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {lead.budget || '—'}
                    </TableCell>
                    <TableCell>
                      <ScoreBadge score={lead.score} level={lead.scoreLevel} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={lead.status} />
                    </TableCell>
                    <TableCell className="text-gray-500 text-sm">
                      {formatDate(lead.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/leads/${lead.id}`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-blue-600" title="查看">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-blue-600" title="编辑">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-green-600" title="添加跟进">
                          <MessageSquarePlus className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-red-600" title="删除">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 底部统计 */}
      {leads.length > 0 && (
        <div className="mt-4 text-sm text-gray-500">
          共 {leads.length} 条线索
        </div>
      )}
    </div>
  )
}
