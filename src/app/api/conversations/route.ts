import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  const { institutionId } = await req.json()

  const conversation = await db.conversation.create({
    data: {
      institutionId,
      visitorId: crypto.randomUUID(),
      source: new URL(req.url).searchParams.get('source') || 'link',
    },
    include: { institution: { select: { welcomeMsg: true } } },
  })

  return NextResponse.json({
    id: conversation.id,
    welcomeMsg: conversation.institution.welcomeMsg,
  })
}
