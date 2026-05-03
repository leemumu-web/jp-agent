import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  const institutionId = req.nextUrl.searchParams.get('institutionId')
  const status = req.nextUrl.searchParams.get('status')
  const level = req.nextUrl.searchParams.get('level')
  const search = req.nextUrl.searchParams.get('search')

  const where: Record<string, unknown> = {}
  if (institutionId) where.institutionId = institutionId
  if (status) where.status = status
  if (level) where.scoreLevel = level
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { contactValue: { contains: search } },
      { recommendedCourseName: { contains: search } },
      { otherNotes: { contains: search } },
    ]
  }

  const leads = await db.lead.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { conversation: { select: { createdAt: true, source: true } } },
  })

  return NextResponse.json(leads)
}
