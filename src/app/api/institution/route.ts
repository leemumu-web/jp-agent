import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  const institution = await db.institution.findFirst({
    include: {
      _count: {
        select: { leads: true, courses: true, faqs: true, conversations: true },
      },
    },
  })
  return NextResponse.json(institution)
}

export async function PUT(req: NextRequest) {
  const data = await req.json()

  const institution = await db.institution.findFirst()
  if (!institution) {
    return NextResponse.json({ error: 'No institution found' }, { status: 404 })
  }

  const updated = await db.institution.update({
    where: { id: institution.id },
    data: {
      name: data.name,
      description: data.description,
      contactInfo: data.contactInfo,
      address: data.address,
      welcomeMsg: data.welcomeMsg,
      leadCapturePrompt: data.leadCapturePrompt,
      aiPersonality: data.aiPersonality,
    },
  })

  return NextResponse.json(updated)
}
