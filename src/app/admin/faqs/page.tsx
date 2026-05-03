'use client'

import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
import { Badge } from '@/components/ui/badge'
import { faqCategoryLabelMap } from '@/lib/labels'
import { FaqForm } from '@/components/admin/FaqForm'

interface FAQ {
  id: string
  question: string
  answer: string
  category: string
  createdAt: string
}

export default function FaqsPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([])
  const [loading, setLoading] = useState(true)
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null)

  function fetchFaqs() {
    const params = new URLSearchParams()
    if (categoryFilter !== 'all') params.set('category', categoryFilter)

    fetch(`/api/faqs?${params}`)
      .then((res) => res.json())
      .then((data) => {
        setFaqs(data)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchFaqs()
  }, [categoryFilter])

  function handleEdit(faq: FAQ) {
    setEditingFaq(faq)
    setShowForm(true)
  }

  async function handleDelete(id: string, question: string) {
    if (!confirm(`确定删除问题「${question.slice(0, 20)}...」吗？`)) return
    const res = await fetch(`/api/faqs/${id}`, { method: 'DELETE' })
    if (res.ok) fetchFaqs()
  }

  function handleFormClose(open: boolean) {
    setShowForm(open)
    if (!open) setEditingFaq(null)
  }

  const categoryColorMap: Record<string, string> = {
    general: 'bg-blue-50 text-blue-700 border-blue-200',
    price: 'bg-orange-50 text-orange-700 border-orange-200',
    schedule: 'bg-purple-50 text-purple-700 border-purple-200',
    refund: 'bg-pink-50 text-pink-700 border-pink-200',
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">常见问题</h1>
        <p className="mt-1 text-sm text-gray-500">
          管理 AI 咨询时参考的常见问题和标准回答
        </p>
      </div>

      <div className="mb-4 flex items-center gap-3">
        <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v ?? 'all')}>
          <SelectTrigger className="w-36 bg-white">
            <SelectValue placeholder="问题分类" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部分类</SelectItem>
            <SelectItem value="general">综合问题</SelectItem>
            <SelectItem value="price">价格相关</SelectItem>
            <SelectItem value="schedule">上课安排</SelectItem>
            <SelectItem value="refund">退费政策</SelectItem>
          </SelectContent>
        </Select>

        <Button className="bg-blue-600 hover:bg-blue-700 ml-auto" onClick={() => { setEditingFaq(null); setShowForm(true) }}>
          <Plus className="mr-1.5 h-4 w-4" />
          新增问题
        </Button>
      </div>

      <Card className="bg-white shadow-sm">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-20 text-gray-400">
              加载中...
            </div>
          ) : faqs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="text-4xl mb-3">❓</div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">
                暂无常见问题
              </h3>
              <p className="text-sm text-gray-500">
                点击右上角的「新增问题」添加第一条 FAQ
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/80">
                  <TableHead className="font-semibold text-gray-700 w-[30%]">问题</TableHead>
                  <TableHead className="font-semibold text-gray-700 w-[45%]">标准回答</TableHead>
                  <TableHead className="font-semibold text-gray-700">分类</TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {faqs.map((faq) => (
                  <TableRow key={faq.id} className="hover:bg-gray-50/50">
                    <TableCell className="font-medium text-gray-900">
                      {faq.question}
                    </TableCell>
                    <TableCell className="text-gray-600 max-w-md truncate">
                      {faq.answer}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={categoryColorMap[faq.category] || ''}
                      >
                        {faqCategoryLabelMap[faq.category] || faq.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-blue-600" title="编辑" onClick={() => handleEdit(faq)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-red-600" title="删除" onClick={() => handleDelete(faq.id, faq.question)}>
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

      {faqs.length > 0 && (
        <div className="mt-4 text-sm text-gray-500">
          共 {faqs.length} 条常见问题
        </div>
      )}

      <FaqForm
        open={showForm}
        onOpenChange={handleFormClose}
        onSuccess={fetchFaqs}
        initialData={editingFaq ?? undefined}
      />
    </div>
  )
}
