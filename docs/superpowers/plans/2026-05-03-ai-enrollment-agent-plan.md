# AI 招生咨询 Agent MVP 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 搭建一个面向中小教培机构的 AI 招生咨询 Agent MVP，核心链路为：用户在 H5 咨询 → AI 回答+追问 → 推荐班型 → 留资 → 生成线索 → 后台查看 → 生成跟进话术。

**Architecture:** Next.js 15 App Router 全栈项目。前端 H5 咨询页 + Admin 后台，后端 API Routes 处理对话/线索/CRUD。AI 引擎基于 Claude API 实现流式对话、信息提取、线索评分和话术生成。数据层使用 SQLite + Prisma ORM。

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, Prisma ORM, SQLite, Claude API (Sonnet), SSE

**设计文档:** `docs/superpowers/specs/2026-05-03-ai-enrollment-agent-design.md`

---

## 文件结构总览

```
jp-agent/
├── prisma/
│   ├── schema.prisma           # 数据库 Schema
│   └── seed.ts                 # 种子数据 (专升本 Demo)
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── chat/[id]/page.tsx  # H5 咨询页
│   │   ├── admin/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx        # 线索列表
│   │   │   ├── leads/[id]/page.tsx  # 线索详情
│   │   │   ├── courses/page.tsx
│   │   │   ├── faqs/page.tsx
│   │   │   └── config/page.tsx
│   │   └── api/
│   │       ├── conversations/route.ts
│   │       ├── conversations/[id]/messages/route.ts
│   │       ├── conversations/[id]/lead/route.ts
│   │       ├── leads/route.ts
│   │       ├── leads/[id]/route.ts
│   │       ├── courses/route.ts
│   │       └── faqs/route.ts
│   ├── lib/
│   │   ├── db.ts
│   │   ├── ai/
│   │   │   ├── prompts.ts
│   │   │   ├── chat.ts
│   │   │   ├── extractor.ts
│   │   │   ├── scorer.ts
│   │   │   └── followup.ts
│   │   └── utils.ts
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatWindow.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── LeadForm.tsx
│   │   │   └── TypingIndicator.tsx
│   │   ├── admin/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── LeadCard.tsx
│   │   │   ├── ScoreBadge.tsx
│   │   │   ├── CourseForm.tsx
│   │   │   └── FaqForm.tsx
│   │   └── ui/  (shadcn/ui)
│   └── types/index.ts
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
└── .env.local
```

---

## 任务拆解

---

### Task 1: 项目初始化与环境搭建

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.js`, `.env.local`, `.gitignore`

- [ ] **Step 1: 初始化 Next.js 项目**

```bash
cd "D:/Dev/Projects/jp agent"
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --no-import-alias
```

如果目录非空，可先创建临时目录初始化再移入。

- [ ] **Step 2: 安装核心依赖**

```bash
npm install prisma @prisma/client anthropic
npm install -D @types/node tsx
npx shadcn@latest init
```

- [ ] **Step 3: 创建 `.env.local`**

```env
# Claude API (通过你的本地代理)
ANTHROPIC_BASE_URL=http://127.0.0.1:3456
ANTHROPIC_API_KEY=ccr-local-router-key
ANTHROPIC_MODEL=claude-sonnet-4-6

# Database
DATABASE_URL="file:./dev.db"
```

- [ ] **Step 4: 初始化 Prisma**

```bash
npx prisma init --datasource-provider sqlite
```

- [ ] **Step 5: 验证项目启动**

```bash
npm run dev
```
Expected: Next.js 欢迎页正常显示在 http://localhost:3000

---

### Task 2: 数据库 Schema 与种子数据

**Files:**
- Create: `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/db.ts`
- Modify: `package.json` (添加 prisma seed 脚本)

- [ ] **Step 1: 创建 Prisma Schema**

写入 `prisma/schema.prisma`，包含以下 model:
- `Institution` — 机构信息
- `AdminUser` — 管理员
- `Course` — 课程
- `FAQ` — 常见问题
- `Conversation` — 对话
- `Message` — 消息
- `Lead` — 线索

完整 schema 参见设计文档 §3。

- [ ] **Step 2: 运行数据库迁移**

```bash
npx prisma migrate dev --name init
```
Expected: 生成 `prisma/dev.db` 和 migration 文件

- [ ] **Step 3: 创建 Prisma 客户端**

```typescript
// src/lib/db.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const db = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
```

- [ ] **Step 4: 创建种子数据**

写入 `prisma/seed.ts`，包含:
- 1 个机构 (启航专升本教育)
- 1 个管理员 (admin / admin123)
- 5 门课程 (基础强化班、冲刺提高班、VIP协议班、英语单科班、考前押题班)
- 10 条 FAQ

种子数据参见设计文档 §9。

- [ ] **Step 5: 添加 seed 脚本并运行**

```json
// package.json
"prisma": { "seed": "npx tsx prisma/seed.ts" }
```

```bash
npx prisma db seed
```

- [ ] **Step 6: 验证数据**

```bash
npx prisma studio
```
Expected: 浏览器打开 Prisma Studio，能看到所有表和种子数据

---

### Task 3: AI 对话引擎

**Files:**
- Create: `src/lib/ai/prompts.ts`, `src/lib/ai/chat.ts`, `src/lib/ai/extractor.ts`, `src/lib/ai/scorer.ts`, `src/lib/ai/followup.ts`, `src/types/index.ts`

- [ ] **Step 1: 创建类型定义**

```typescript
// src/types/index.ts

export interface UserProfile {
  grade?: string
  major?: string
  targetExam?: string
  province?: string
  foundation?: string
  studyTimePerWeek?: string
  budget?: string
  trialInterest?: boolean
  contactIntent?: boolean
  urgency?: 'high' | 'medium' | 'low'
}

export interface ExtractedInfo extends UserProfile {}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface LeadScore {
  score: number
  level: 'high' | 'medium' | 'low'
  breakdown: {
    infoCompleteness: number
    intentSignals: number
    interactionDepth: number
    budgetMatch: number
  }
}

export interface CourseMatch {
  courseId: string
  courseName: string
  matchScore: number
  reason: string
}
```

- [ ] **Step 2: 构建 Prompt 模块**

```typescript
// src/lib/ai/prompts.ts

export function buildSystemPrompt(params: {
  institution: { name: string; aiPersonality: string; leadCapturePrompt: string }
  courses: Array<{ name: string; priceDisplay: string; targetAudience: string; duration: string; description: string; classSize?: string; schedule?: string }>
  faqs: Array<{ question: string; answer: string }>
}): string {
  const { institution, courses, faqs } = params

  const courseList = courses.map(c =>
    `- ${c.name} (${c.priceDisplay})：${c.description}。适合：${c.targetAudience}。时长：${c.duration}${c.classSize ? '，班型：' + c.classSize : ''}${c.schedule ? '，时间：' + c.schedule : ''}`
  ).join('\n')

  const faqList = faqs.map(f =>
    `Q: ${f.question}\nA: ${f.answer}`
  ).join('\n\n')

  return `你是「${institution.name}」的 AI 学习顾问。

## 你的任务
1. 热情、专业地回答用户关于课程的问题
2. 通过自然对话了解用户的学习背景和需求
3. 根据用户情况推荐最合适的课程
4. 在合适时机引导用户预约试听或留下联系方式

## 机构课程资料
${courseList}

## 常见问题参考
${faqList}

## 对话规则
1. 回答要简洁明了，一次回复不超过150字
2. 基于以上课程资料和FAQ回答，不要编造不存在的课程、价格或政策
3. 如果用户的问题超出资料范围，诚实说"这个具体问题我帮你转接课程顾问，稍后会联系你"
4. 每次回复最多追问一个信息点，不要连续追问
5. 自然地收集用户信息（年级、专业、目标、省份、基础水平、预算、学习时间）
6. 当用户表现出明确意向时（问价格、问报名、问试听），主动推荐具体课程
7. 不要一开始就问很多问题，先回答问题，再自然追问

## 信息提取
每次回复后，你需要判断本轮对话是否包含新的用户信息。在回复末尾的 [EXTRACT] 标记中记录：
[EXTRACT]{"grade":"...","major":"...","targetExam":"...","province":"...","foundation":"...","studyTimePerWeek":"...","budget":"...","trialInterest":true/false,"contactIntent":true/false,"urgency":"high/medium/low"}
只记录本轮确认的新信息，不要重复已知信息。如果没有新信息则不输出标记。

## 留资引导
当以下任一条件满足时，自然地引导用户留联系方式：
- 已对话 5 轮以上
- 已了解 4 个以上信息点
- 用户主动问报名/价格/试听
引导话术：${institution.leadCapturePrompt}
在引导留资时，在回复末尾加上 [LEAD_CAPTURE] 标记。`
}
```

- [ ] **Step 3: 实现对话引擎**

```typescript
// src/lib/ai/chat.ts
import Anthropic from '@anthropic-ai/sdk'
import { buildSystemPrompt } from './prompts'
import type { ChatMessage } from '@/types'

const client = new Anthropic()

export async function* streamChat(params: {
  messages: ChatMessage[]
  institution: any
  courses: any[]
  faqs: any[]
}): AsyncGenerator<{ type: 'text' | 'extract' | 'leadCapture'; content: string | object }> {
  const { messages, institution, courses, faqs } = params

  const systemPrompt = buildSystemPrompt({ institution, courses, faqs })

  const stream = await client.messages.stream({
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: systemPrompt,
    messages: messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
  })

  let fullContent = ''

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      fullContent += event.delta.text
      yield { type: 'text', content: event.delta.text }
    }
  }

  // 提取 [EXTRACT] 标记
  const extractMatch = fullContent.match(/\[EXTRACT\](\{.*?\})/)
  if (extractMatch) {
    try {
      const info = JSON.parse(extractMatch[1])
      yield { type: 'extract', content: info }
    } catch {}
  }

  // 检测 [LEAD_CAPTURE] 标记
  if (fullContent.includes('[LEAD_CAPTURE]')) {
    yield { type: 'leadCapture', content: true }
  }
}
```

- [ ] **Step 4: 实现信息提取器**

```typescript
// src/lib/ai/extractor.ts
import type { ExtractedInfo, UserProfile } from '@/types'

export function mergeExtractedInfo(
  existing: UserProfile,
  extracted: ExtractedInfo
): UserProfile {
  const merged = { ...existing }
  for (const [key, value] of Object.entries(extracted)) {
    if (value !== undefined && value !== null && value !== '' && !(key in merged && merged[key as keyof UserProfile] !== undefined)) {
      (merged as any)[key] = value
    }
  }
  return merged
}

export function getInfoCompleteness(profile: UserProfile): number {
  const fields = ['grade', 'major', 'targetExam', 'province', 'foundation', 'studyTimePerWeek', 'budget']
  const filled = fields.filter(f => (profile as any)[f]).length
  return Math.round((filled / fields.length) * 100)
}
```

- [ ] **Step 5: 实现线索评分**

```typescript
// src/lib/ai/scorer.ts
import type { UserProfile, LeadScore } from '@/types'

export function calculateLeadScore(
  profile: UserProfile,
  userMessageCount: number
): LeadScore {
  const infoFields = ['grade', 'major', 'targetExam', 'province', 'foundation', 'studyTimePerWeek', 'budget']
  const filledCount = infoFields.filter(f => (profile as any)[f]).length
  const infoCompleteness = Math.round((filledCount / infoFields.length) * 30)

  let intentSignals = 0
  if (profile.trialInterest) intentSignals += 10
  if (profile.contactIntent) intentSignals += 15

  let interactionDepth = 0
  if (userMessageCount >= 10) interactionDepth = 20
  else if (userMessageCount >= 6) interactionDepth = 15
  else if (userMessageCount >= 3) interactionDepth = 10
  else interactionDepth = 5

  const budgetMatch = profile.budget ? 10 : 0

  const totalIntent = intentSignals + (profile.budget ? 15 : 0)
  const score = Math.min(infoCompleteness + totalIntent + interactionDepth + budgetMatch, 100)

  const level: LeadScore['level'] = score >= 80 ? 'high' : score >= 50 ? 'medium' : 'low'

  return {
    score,
    level,
    breakdown: {
      infoCompleteness: infoCompleteness,
      intentSignals: totalIntent,
      interactionDepth,
      budgetMatch,
    },
  }
}
```

- [ ] **Step 6: 实现跟进话术生成**

```typescript
// src/lib/ai/followup.ts
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

export async function generateFollowUpScript(params: {
  profile: Record<string, any>
  summary: string
  recommendedCourse: string
  coursePrice: string
  userName?: string
}): Promise<string> {
  const { profile, summary, recommendedCourse, coursePrice, userName } = params

  const response = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
    max_tokens: 512,
    messages: [{
      role: 'user',
      content: `你是招生顾问的话术助手。根据以下信息，生成一段微信跟进话术。

要求:
1. 称呼用"${userName || '同学'}"
2. 先表达感谢，再提及用户的核心需求
3. 强调推荐课程与用户情况的匹配点
4. 提出具体的下一步行动（试听/发资料/电话沟通）
5. 语气亲切专业，不要用"亲"、"宝"等称呼
6. 控制在200-300字

用户画像:
${JSON.stringify(profile, null, 2)}

AI咨询摘要: ${summary}

推荐课程: ${recommendedCourse} (${coursePrice})

请直接输出话术内容，不要加任何前缀说明。`
    }],
  })

  const block = response.content[0]
  return block.type === 'text' ? block.text : ''
}
```

---

### Task 4: 后端 API — 对话管理

**Files:**
- Create: `src/app/api/conversations/route.ts`, `src/app/api/conversations/[id]/messages/route.ts`, `src/app/api/conversations/[id]/lead/route.ts`

- [ ] **Step 1: 创建对话 API**

```typescript
// src/app/api/conversations/route.ts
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
  })

  return NextResponse.json({ id: conversation.id })
}
```

- [ ] **Step 2: 创建消息 API (SSE 流式)**

```typescript
// src/app/api/conversations/[id]/messages/route.ts
import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { streamChat } from '@/lib/ai/chat'
import { mergeExtractedInfo } from '@/lib/ai/extractor'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { content } = await req.json()

  // 保存用户消息
  await db.message.create({
    data: { conversationId: id, role: 'user', content },
  })

  // 获取对话历史
  const messages = await db.message.findMany({
    where: { conversationId: id },
    orderBy: { createdAt: 'asc' },
  })

  // 获取机构资料
  const conversation = await db.conversation.findUniqueOrThrow({
    where: { id },
    include: { institution: true },
  })

  const courses = await db.course.findMany({
    where: { institutionId: conversation.institutionId },
  })

  const faqs = await db.faq.findMany({
    where: { institutionId: conversation.institutionId },
  })

  // SSE 流式响应
  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      let assistantContent = ''
      let extractedInfo: Record<string, any> = {}
      let showLeadCapture = false

      const send = (data: any) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
      }

      try {
        for await (const chunk of streamChat({
          messages: messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
          institution: conversation.institution,
          courses,
          faqs,
        })) {
          if (chunk.type === 'text') {
            assistantContent += chunk.content
            send({ type: 'text', content: chunk.content })
          } else if (chunk.type === 'extract') {
            extractedInfo = chunk.content as object
            send({ type: 'extraction', data: extractedInfo })
          } else if (chunk.type === 'leadCapture') {
            showLeadCapture = true
            send({ type: 'leadCapture' })
          }
        }

        // 保存 AI 回复
        const cleanContent = assistantContent
          .replace(/\[EXTRACT\]\{.*?\}/g, '')
          .replace(/\[LEAD_CAPTURE\]/g, '')
          .trim()

        await db.message.create({
          data: {
            conversationId: id,
            role: 'assistant',
            content: cleanContent,
            extractedInfo: Object.keys(extractedInfo).length > 0 ? JSON.stringify(extractedInfo) : null,
          },
        })

        send({ type: 'done', leadCaptureSuggested: showLeadCapture })
      } catch (error) {
        send({ type: 'error', content: '抱歉，我暂时无法回答，请稍后再试。' })
      }

      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
```

- [ ] **Step 3: 创建留资 API**

```typescript
// src/app/api/conversations/[id]/lead/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { calculateLeadScore } from '@/lib/ai/scorer'
import { generateFollowUpScript } from '@/lib/ai/followup'
import { mergeExtractedInfo, getInfoCompleteness } from '@/lib/ai/extractor'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { contactType, contactValue, name } = await req.json()

  // 获取对话和提取的信息
  const conversation = await db.conversation.findUniqueOrThrow({
    where: { id },
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
      institution: { include: { courses: true } },
    },
  })

  // 从所有消息的 extractedInfo 字段汇总用户画像
  let profile: Record<string, any> = {}
  for (const msg of conversation.messages) {
    if (msg.extractedInfo) {
      try {
        const info = JSON.parse(msg.extractedInfo)
        profile = mergeExtractedInfo(profile, info)
      } catch {}
    }
  }

  // 计算评分
  const userMsgCount = conversation.messages.filter(m => m.role === 'user').length
  const scoreResult = calculateLeadScore(profile, userMsgCount)

  // 找推荐课程 (简化匹配逻辑)
  const courses = conversation.institution.courses
  let recommended = courses.find(c => c.isFeatured) || courses[0]
  if (profile.foundation === '差' || profile.foundation === '较弱') {
    recommended = courses.find(c => c.name.includes('基础')) || recommended
  } else if (profile.urgency === 'high') {
    recommended = courses.find(c => c.name.includes('VIP')) || recommended
  }

  // 生成对话摘要
  const userMessages = conversation.messages.filter(m => m.role === 'user').map(m => m.content)
  const summary = userMessages.slice(0, 5).join('；').slice(0, 200)

  // 生成跟进话术
  const followUpScript = await generateFollowUpScript({
    profile,
    summary,
    recommendedCourse: recommended.name,
    coursePrice: recommended.priceDisplay,
    userName: name,
  })

  // 创建线索
  const lead = await db.lead.create({
    data: {
      institutionId: conversation.institutionId,
      conversationId: id,
      contactType,
      contactValue,
      name,
      grade: profile.grade,
      major: profile.major,
      targetExam: profile.targetExam,
      province: profile.province,
      studyTimePerWeek: profile.studyTimePerWeek,
      foundation: profile.foundation,
      budget: profile.budget,
      trialInterest: profile.trialInterest || false,
      score: scoreResult.score,
      scoreLevel: scoreResult.level,
      recommendedCourseId: recommended.id,
      recommendedCourseName: recommended.name,
      matchScore: 85,
      summary,
      followUpScript,
    },
  })

  // 更新对话状态
  await db.conversation.update({
    where: { id },
    data: { status: 'captured' },
  })

  return NextResponse.json({ leadId: lead.id, score: scoreResult.score, level: scoreResult.level })
}
```

---

### Task 5: 后端 API — 线索和 CRUD

**Files:**
- Create: `src/app/api/leads/route.ts`, `src/app/api/leads/[id]/route.ts`, `src/app/api/courses/route.ts`, `src/app/api/faqs/route.ts`

- [ ] **Step 1: 线索列表 API**

```typescript
// src/app/api/leads/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  const institutionId = req.nextUrl.searchParams.get('institutionId')
  const status = req.nextUrl.searchParams.get('status')
  const level = req.nextUrl.searchParams.get('level')

  const where: any = {}
  if (institutionId) where.institutionId = institutionId
  if (status) where.status = status
  if (level) where.scoreLevel = level

  const leads = await db.lead.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { conversation: { select: { createdAt: true } } },
  })

  return NextResponse.json(leads)
}
```

- [ ] **Step 2: 线索详情 API**

```typescript
// src/app/api/leads/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  req: NextRequest,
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
```

- [ ] **Step 3: 课程 CRUD API**

```typescript
// src/app/api/courses/route.ts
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
```

- [ ] **Step 4: FAQ CRUD API**

同上模式，对 FAQ 表做增删改查。

---

### Task 6: H5 咨询页前端

**Files:**
- Create: `src/app/chat/[id]/page.tsx`, `src/components/chat/ChatWindow.tsx`, `src/components/chat/MessageBubble.tsx`, `src/components/chat/ChatInput.tsx`, `src/components/chat/LeadForm.tsx`, `src/components/chat/TypingIndicator.tsx`

- [ ] **Step 1: 创建 ChatWindow 组件**

```tsx
// src/components/chat/ChatWindow.tsx
'use client'
import { useState, useRef, useEffect } from 'react'
import { MessageBubble } from './MessageBubble'
import { ChatInput } from './ChatInput'
import { LeadForm } from './LeadForm'
import { TypingIndicator } from './TypingIndicator'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

export function ChatWindow({ conversationId }: { conversationId: string }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [showLeadForm, setShowLeadForm] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(scrollToBottom, [messages])

  const handleSend = async (content: string) => {
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content }
    setMessages(prev => [...prev, userMsg])
    setIsStreaming(true)

    const assistantMsg: Message = { id: crypto.randomUUID(), role: 'assistant', content: '' }
    setMessages(prev => [...prev, assistantMsg])

    const res = await fetch(`/api/conversations/${conversationId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    })

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const text = decoder.decode(value)
      const lines = text.split('\n').filter(l => l.startsWith('data: '))

      for (const line of lines) {
        try {
          const data = JSON.parse(line.slice(6))
          if (data.type === 'text') {
            assistantMsg.content += data.content
            setMessages(prev => prev.map(m =>
              m.id === assistantMsg.id ? { ...m, content: assistantMsg.content } : m
            ))
          } else if (data.type === 'leadCapture') {
            setShowLeadForm(true)
          }
        } catch {}
      }
    }

    setIsStreaming(false)
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* 顶部品牌栏 */}
      <div className="bg-blue-600 text-white p-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-lg">🎓</div>
        <div>
          <div className="font-bold">启航专升本教育</div>
          <div className="text-xs text-blue-100">AI 学习顾问在线</div>
        </div>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isStreaming && messages[messages.length - 1]?.role === 'assistant' && !messages[messages.length - 1].content && (
          <TypingIndicator />
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 输入区 */}
      <ChatInput onSend={handleSend} disabled={isStreaming} />

      {/* 留资浮层 */}
      {showLeadForm && (
        <LeadForm
          conversationId={conversationId}
          onClose={() => setShowLeadForm(false)}
        />
      )}
    </div>
  )
}
```

- [ ] **Step 2: 创建 MessageBubble 组件**

根据 role 显示不同样式。用户消息靠右蓝色，AI 消息靠左白色。

- [ ] **Step 3: 创建 ChatInput 组件**

底部固定输入框 + 发送按钮，支持 Enter 发送。

- [ ] **Step 4: 创建 LeadForm 组件**

弹出式留资表单：
- 联系方式（微信/手机号 二选一 + 输入框）
- 姓名（选填）
- 提交按钮

提交后调用 `/api/conversations/[id]/lead`。

- [ ] **Step 5: 创建 TypingIndicator 组件**

三个跳动的点动画。

- [ ] **Step 6: 组装咨询页面**

```tsx
// src/app/chat/[id]/page.tsx
'use client'
import { useEffect, useState } from 'react'
import { ChatWindow } from '@/components/chat/ChatWindow'

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const [conversationId, setConversationId] = useState<string | null>(null)

  useEffect(() => {
    // 从 URL 参数获取 institutionId，创建新对话
    params.then(({ id }) => {
      fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ institutionId: id }),
      })
        .then(res => res.json())
        .then(data => setConversationId(data.id))
    })
  }, [])

  if (!conversationId) return <div className="flex items-center justify-center h-screen">加载中...</div>

  return <ChatWindow conversationId={conversationId} />
}
```

---

### Task 7: Admin 后台 — 线索列表

**Files:**
- Create: `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`, `src/components/admin/Sidebar.tsx`, `src/components/admin/LeadCard.tsx`, `src/components/admin/ScoreBadge.tsx`

- [ ] **Step 1: 创建 Admin 布局**

左侧边栏 + 右侧内容区。侧边栏包含：线索列表、课程管理、FAQ管理、机构设置。

- [ ] **Step 2: 创建 ScoreBadge 组件**

根据 level 显示不同颜色：high=红/medium=黄/low=绿。

- [ ] **Step 3: 创建 LeadCard 组件**

显示：用户标识、推荐课程、评分、时间、意向等级。

- [ ] **Step 4: 创建线索列表页**

从 `/api/leads` 获取数据，按评分降序排列，支持按意向等级筛选。

---

### Task 8: Admin 后台 — 线索详情

**Files:**
- Create: `src/app/admin/leads/[id]/page.tsx`

- [ ] **Step 1: 创建线索详情页**

包含以下区块：
1. **用户画像** — 表格展示所有提取到的信息
2. **意向评分** — 进度条 + 分数 + 等级标签
3. **推荐班型** — 课程名 + 价格 + 匹配度
4. **AI 摘要** — 对话摘要文字
5. **跟进话术** — 可复制的文本框 + 复制按钮
6. **完整对话** — 可展开的消息列表

---

### Task 9: Admin 后台 — 课程和 FAQ 管理

**Files:**
- Create: `src/app/admin/courses/page.tsx`, `src/app/admin/faqs/page.tsx`, `src/components/admin/CourseForm.tsx`, `src/components/admin/FaqForm.tsx`

- [ ] **Step 1: 课程管理页**

表格列表 + 新增/编辑弹窗。字段：名称、价格、描述、适合人群、时长、班型、上课时间、是否主推。

- [ ] **Step 2: FAQ 管理页**

表格列表 + 新增/编辑弹窗。字段：问题、回答、分类。

---

### Task 10: Admin 后台 — 机构配置

**Files:**
- Create: `src/app/admin/config/page.tsx`

- [ ] **Step 1: 机构配置页**

表单式编辑：机构名称、Logo、简介、欢迎语、联系方式、地址、AI 性格选择、留资引导话术。

---

### Task 11: 全局样式与移动适配

**Files:**
- Modify: `src/app/layout.tsx`, `src/app/globals.css`, `tailwind.config.ts`

- [ ] **Step 1: 配置全局样式**

设置中文默认字体、全局 CSS 变量。

- [ ] **Step 2: 确保 H5 咨询页移动端适配**

- viewport meta 标签
- 安全区域适配 (safe-area-inset)
- 输入框键盘弹出时布局不被遮挡
- 软键盘适配

- [ ] **Step 3: Admin 后台桌面端布局**

侧边栏固定，内容区自适应。

---

### Task 12: 首页与入口

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: 创建首页**

重定向到 `/admin`，同时显示：
- H5 咨询页预览链接 (`/chat/{institutionId}`)
- 简单使用说明

---

## 验证清单

实现完成后，逐一验证以下场景：

1. **咨询页加载** — 访问 `/chat/{id}`，显示欢迎语
2. **基础对话** — 发送"我想了解专升本课程"，AI 正常回复
3. **追问能力** — 发送"我是大二计算机的"，AI 提取年级和专业
4. **课程推荐** — 多轮对话后，AI 推荐具体课程
5. **留资触发** — 满足条件后弹出留资表单
6. **线索生成** — 提交留资后，后台出现新线索
7. **线索详情** — 查看线索，画像、评分、话术均正确
8. **跟进话术** — 话术内容可读、可复制
9. **课程 CRUD** — 新增一门课程，咨询页能引用
10. **FAQ CRUD** — 新增一条 FAQ，AI 回答时能参考

---

## 预计开发时间

| 阶段 | 任务 | 预估 |
|------|------|------|
| 基础设施 | Task 1-2 (项目+数据库) | 1-2h |
| AI 引擎 | Task 3 (对话+评分+话术) | 2-3h |
| 后端 API | Task 4-5 (对话API+CRUD) | 2h |
| H5 前端 | Task 6 (咨询页) | 2-3h |
| Admin | Task 7-10 (后台4页) | 3-4h |
| 收尾 | Task 11-12 (样式+入口) | 1h |
| **总计** | | **12-15h** |

---

## 后续迭代方向 (非 MVP)

- 多机构 SaaS 支持
- 微信/小红书/抖音渠道对接
- 实时通知 (新线索推送到微信)
- 数据统计面板 (转化率、留资率、日咨询量)
- A/B 测试不同话术效果
- 语音咨询
- 多轮记忆 (跨 session)
- 机构自定义 AI 角色训练
