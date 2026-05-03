import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  const institutionId = req.nextUrl.searchParams.get('institutionId')
  const category = req.nextUrl.searchParams.get('category')

  const where: Record<string, string> = {}
  if (institutionId) where.institutionId = institutionId
  if (category) where.category = category

  const faqs = await db.fAQ.findMany({
    where: Object.keys(where).length > 0 ? where : undefined,
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json(faqs)
}

export async function POST(req: NextRequest) {
  const data = await req.json()
  const faq = await db.fAQ.create({ data })
  return NextResponse.json(faq, { status: 201 })
}
