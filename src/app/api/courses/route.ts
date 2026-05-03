import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  const institutionId = req.nextUrl.searchParams.get('institutionId')
  const courses = await db.course.findMany({
    where: institutionId ? { institutionId } : undefined,
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json(courses)
}

export async function POST(req: NextRequest) {
  const data = await req.json()
  const course = await db.course.create({ data })
  return NextResponse.json(course, { status: 201 })
}
