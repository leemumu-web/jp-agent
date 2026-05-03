import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const data = await req.json()

  const faq = await db.fAQ.update({
    where: { id },
    data: {
      question: data.question,
      answer: data.answer,
      category: data.category,
    },
  })

  return NextResponse.json(faq)
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  await db.fAQ.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
