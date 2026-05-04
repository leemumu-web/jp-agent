import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const lead = await db.lead.findUniqueOrThrow({
    where: { id },
    include: {
      conversation: {
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      },
    },
  })

  return NextResponse.json(lead)
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const data = await req.json()

  const validStatuses = ['new', 'contacted', 'converted', 'lost']
  if (!validStatuses.includes(data.status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
  }

  try {
    const lead = await db.lead.update({
      where: { id },
      data: { status: data.status },
    })
    return NextResponse.json(lead)
  } catch {
    return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
  }
}
