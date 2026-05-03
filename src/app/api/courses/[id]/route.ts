import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const data = await req.json()

  const course = await db.course.update({
    where: { id },
    data: {
      name: data.name,
      price: data.price,
      priceDisplay: data.priceDisplay,
      description: data.description,
      targetAudience: data.targetAudience,
      duration: data.duration,
      classSize: data.classSize || null,
      schedule: data.schedule || null,
      isFeatured: data.isFeatured ?? false,
    },
  })

  return NextResponse.json(course)
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  await db.course.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
