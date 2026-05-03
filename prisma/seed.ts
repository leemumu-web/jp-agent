import 'dotenv/config'
import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { createHash } from 'crypto'

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || 'file:./dev.db',
})
const prisma = new PrismaClient({ adapter })

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

async function main() {
  // 1. 创建机构
  const institution = await prisma.institution.create({
    data: {
      name: '启航专升本教育',
      description: '专注专升本培训10年，累计帮助2万+学员成功上岸',
      welcomeMsg: '你好！欢迎咨询启航专升本教育 👋 我是你的 AI 学习顾问，有任何关于专升本的问题都可以问我，比如课程安排、报名条件、考试科目等。请问你想了解什么？',
      contactInfo: '400-888-9999',
      address: '郑州市金水区文化路100号',
      aiPersonality: 'friendly',
      leadCapturePrompt: '为了不错过试听名额，方便留个微信或手机号，我们的老师会第一时间联系你安排免费试听课~',
    },
  })

  // 2. 创建管理员
  await prisma.adminUser.create({
    data: {
      institutionId: institution.id,
      username: 'admin',
      passwordHash: hashPassword('admin123'),
      role: 'admin',
    },
  })

  // 3. 创建课程
  const courses = await Promise.all([
    prisma.course.create({
      data: {
        institutionId: institution.id,
        name: '基础强化班',
        price: 498000,
        priceDisplay: '¥4,980',
        description: '英语零基础起步 + 专业课入门，系统打牢基础',
        targetAudience: '基础薄弱、大一大二开始备考的学生',
        duration: '6个月',
        classSize: '小班20人',
        schedule: '周末班/晚班',
        isFeatured: true,
        tags: JSON.stringify(['基础强化', '英语', '专业课']),
      },
    }),
    prisma.course.create({
      data: {
        institutionId: institution.id,
        name: '冲刺提高班',
        price: 358000,
        priceDisplay: '¥3,580',
        description: '真题精讲 + 模拟训练，快速提分',
        targetAudience: '有一定基础、考前4-6个月的学生',
        duration: '4个月',
        classSize: '小班25人',
        schedule: '周末班',
        isFeatured: false,
        tags: JSON.stringify(['冲刺', '提分', '真题']),
      },
    }),
    prisma.course.create({
      data: {
        institutionId: institution.id,
        name: 'VIP 协议班',
        price: 1280000,
        priceDisplay: '¥12,800',
        description: '1对1答疑 + 全程跟踪 + 不过退费保障',
        targetAudience: '目标名校、要求保过的同学',
        duration: '8个月',
        classSize: '1对1',
        schedule: '随时安排',
        isFeatured: false,
        tags: JSON.stringify(['VIP', '保过', '1对1']),
      },
    }),
    prisma.course.create({
      data: {
        institutionId: institution.id,
        name: '英语单科班',
        price: 228000,
        priceDisplay: '¥2,280',
        description: '英语词汇/语法/阅读专项突破',
        targetAudience: '只需补英语的同学',
        duration: '4个月',
        classSize: '小班25人',
        schedule: '晚班/周末班',
        isFeatured: false,
        tags: JSON.stringify(['英语', '单科']),
      },
    }),
    prisma.course.create({
      data: {
        institutionId: institution.id,
        name: '考前押题班',
        price: 98000,
        priceDisplay: '¥980',
        description: '历年真题解析 + 押题预测，考前冲刺',
        targetAudience: '已有基础、考前1-2个月冲刺',
        duration: '2周',
        classSize: '大班50人',
        schedule: '考前集中',
        isFeatured: false,
        tags: JSON.stringify(['押题', '冲刺', '短期']),
      },
    }),
  ])

  // 4. 创建 FAQ
  await prisma.fAQ.createMany({
    data: [
      {
        institutionId: institution.id,
        question: '专升本考试难吗？',
        answer: '专升本考试难度适中，比高考简单。只要认真备考，大部分同学都能考上。我们往年的学员上岸率在85%以上。',
        category: 'general',
      },
      {
        institutionId: institution.id,
        question: '什么时候开始准备比较好？',
        answer: '建议大二开始准备，时间充裕，压力小。大三开始也可以，但需要更密集的学习计划。越早开始，基础越扎实。',
        category: 'general',
      },
      {
        institutionId: institution.id,
        question: '可以跨专业报考吗？',
        answer: '大部分省份可以跨专业，但部分院校有限制。建议先确定目标院校和专业，再制定学习计划。',
        category: 'general',
      },
      {
        institutionId: institution.id,
        question: '上课形式是什么？线上还是线下？',
        answer: '我们提供线上+线下两种模式。线下小班面授在各校区，线上直播课可以回放。两种模式课程内容一样。',
        category: 'schedule',
      },
      {
        institutionId: institution.id,
        question: '你们的师资怎么样？',
        answer: '我们的老师都是硕士以上学历，有3年以上专升本教学经验。英语老师是海外留学背景，专业课老师是目标院校毕业。',
        category: 'general',
      },
      {
        institutionId: institution.id,
        question: '试听课怎么安排？',
        answer: '我们每周都有免费试听课，线上线下都可以参加。一般提前1-2天预约就能安排上。',
        category: 'schedule',
      },
      {
        institutionId: institution.id,
        question: '如果没考上可以退费吗？',
        answer: 'VIP协议班有退费保障。其他班型我们提供免费重修一次的机会，相当于双重保障。',
        category: 'refund',
      },
      {
        institutionId: institution.id,
        question: '学费可以分期吗？',
        answer: '可以分期，支持花呗、信用卡分期，也支持分三期支付，无利息。',
        category: 'price',
      },
      {
        institutionId: institution.id,
        question: '在哪些城市有校区？',
        answer: '目前在郑州、武汉、西安、成都设有线下校区。线上课程全国都可以报名。',
        category: 'general',
      },
      {
        institutionId: institution.id,
        question: '考试一般考什么科目？',
        answer: '一般考英语+专业课，具体科目因省份和专业而异。你告诉我省份和专业，我帮你查具体的考试科目。',
        category: 'general',
      },
    ],
  })

  console.log('Seed data created:')
  console.log(`  Institution: ${institution.name} (${institution.id})`)
  console.log(`  Courses: ${courses.length}`)
  console.log(`  FAQs: 10`)
  console.log(`  Admin: admin / admin123`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
