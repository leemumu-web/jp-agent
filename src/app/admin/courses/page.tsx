'use client'

import { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, Star } from 'lucide-react'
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
import { Badge } from '@/components/ui/badge'
import { CourseForm } from '@/components/admin/CourseForm'

interface Course {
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
  createdAt: string
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)

  const fetchCourses = useCallback(() => {
    fetch('/api/courses')
      .then((res) => res.json())
      .then((data) => {
        setCourses(data)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    fetchCourses()
  }, [fetchCourses])

  function handleEdit(course: Course) {
    setEditingCourse(course)
    setShowForm(true)
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`确定删除课程「${name}」吗？`)) return
    const res = await fetch(`/api/courses/${id}`, { method: 'DELETE' })
    if (res.ok) fetchCourses()
  }

  function handleFormClose(open: boolean) {
    setShowForm(open)
    if (!open) setEditingCourse(null)
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">课程管理</h1>
        <p className="mt-1 text-sm text-gray-500">
          管理机构开设的课程信息，包括价格、适合人群和上课安排
        </p>
      </div>

      <div className="mb-4 flex justify-end">
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => { setEditingCourse(null); setShowForm(true) }}>
          <Plus className="mr-1.5 h-4 w-4" />
          新增课程
        </Button>
      </div>

      <Card className="bg-white shadow-sm">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-20 text-gray-400">
              加载中...
            </div>
          ) : courses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="text-4xl mb-3">📚</div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">
                暂无课程数据
              </h3>
              <p className="text-sm text-gray-500">
                点击右上角的「新增课程」添加第一门课程
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/80">
                  <TableHead className="font-semibold text-gray-700">课程名称</TableHead>
                  <TableHead className="font-semibold text-gray-700">价格</TableHead>
                  <TableHead className="font-semibold text-gray-700">适合人群</TableHead>
                  <TableHead className="font-semibold text-gray-700">课时</TableHead>
                  <TableHead className="font-semibold text-gray-700">班型</TableHead>
                  <TableHead className="font-semibold text-gray-700">上课时间</TableHead>
                  <TableHead className="font-semibold text-gray-700">主推</TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.map((course) => (
                  <TableRow key={course.id} className="hover:bg-gray-50/50">
                    <TableCell className="font-medium text-gray-900">
                      {course.name}
                    </TableCell>
                    <TableCell className="text-blue-600 font-semibold">
                      {course.priceDisplay}
                    </TableCell>
                    <TableCell className="text-gray-600 max-w-[200px] truncate">
                      {course.targetAudience}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {course.duration}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {course.classSize || '—'}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {course.schedule || '—'}
                    </TableCell>
                    <TableCell>
                      {course.isFeatured ? (
                        <Badge className="bg-amber-50 text-amber-700 border-amber-200">
                          <Star className="mr-1 h-3 w-3 fill-amber-500" />
                          主推
                        </Badge>
                      ) : (
                        <span className="text-gray-400 text-sm">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-blue-600" title="编辑" onClick={() => handleEdit(course)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-red-600" title="删除" onClick={() => handleDelete(course.id, course.name)}>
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

      {courses.length > 0 && (
        <div className="mt-4 text-sm text-gray-500">
          共 {courses.length} 门课程
        </div>
      )}

      <CourseForm
        open={showForm}
        onOpenChange={handleFormClose}
        onSuccess={fetchCourses}
        initialData={editingCourse ?? undefined}
      />
    </div>
  )
}
