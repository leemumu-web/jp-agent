# AI 招生咨询 Agent MVP 设计规格

> **产品定位:** 面向中小教培机构的 AI 招生咨询 Agent
> **核心场景:** 家长/学生在 H5 页面咨询课程 → AI 回答并追问 → 推荐班型 → 引导留资 → 生成线索 → 后台查看
> **Demo 垂类:** 专升本培训机构（可扩展到 K12、艺考、职业培训等）
> **日期:** 2026-05-03

---

## 1. 产品架构总览

```
┌─────────────────────────────────────────────────────────┐
│                    用户端 (H5 页面)                      │
│  ┌─────────────┐                                        │
│  │ AI 咨询对话  │ ← 用户提问，AI 回答+追问                │
│  │ (流式输出)   │ → 达到条件时弹出留资表单                  │
│  └──────┬──────┘                                        │
│         │                                               │
├─────────┼───────────────────────────────────────────────┤
│         ▼                                               │
│  ┌──────────────────────────────────────────────────┐  │
│  │              后端 API (Next.js Route Handlers)     │  │
│  │  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │  │
│  │  │对话管理 API│  │线索生成 API│  │机构管理 API    │  │  │
│  │  └────┬─────┘  └────┬─────┘  └───────┬───────┘  │  │
│  │       │             │                │           │  │
│  │       ▼             ▼                ▼           │  │
│  │  ┌─────────────────────────────────────────────┐│  │
│  │  │          AI 对话引擎 (Claude API)            ││  │
│  │  │  - System Prompt 构建                        ││  │
│  │  │  - 信息提取 & 画像更新                        ││  │
│  │  │  - 线索评分                                  ││  │
│  │  │  - 跟进话术生成                              ││  │
│  │  └─────────────────────────────────────────────┘│  │
│  └──────────────────────────────────────────────────┘  │
│         │                                               │
├─────────┼───────────────────────────────────────────────┤
│         ▼                                               │
│  ┌──────────────────────────────────────────────────┐  │
│  │              管理后台 (Admin Dashboard)            │  │
│  │  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │  │
│  │  │线索列表   │  │线索详情   │  │机构资料配置    │  │  │
│  │  │(评分排序) │  │(画像+话术)│  │(课程/FAQ)     │  │  │
│  │  └──────────┘  └──────────┘  └───────────────┘  │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────┐  │
│  │          数据层 (SQLite + Prisma ORM)              │  │
│  │  Institutions │ Courses │ FAQs │ Conversations    │  │
│  │  Messages     │ Leads   │ AdminUsers              │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 2. 核心页面设计

### 2.1 H5 咨询页 `/chat/[institutionId]`

**入口:** 分享链接 / 二维码 / 公众号菜单 / 抖音私信

**布局 (移动端优先):**
```
┌─────────────────────────┐
│ [机构Logo] 机构名称       │ ← 顶部品牌栏
├─────────────────────────┤
│                         │
│  🤖 你好！我是XX教育的    │
│  AI学习顾问，请问你想     │
│  了解什么课程？          │
│                         │
│         我想了解专升本 →  │
│                         │
│  🤖 专升本是我们的王牌    │
│  项目！方便告诉我你目前    │
│  是大几？学什么专业？     │
│                         │
│  我是大二，计算机专业...  │ ← 用户气泡
│                         │
│  [流式输出中...]         │
│                         │
├─────────────────────────┤
│ [输入框           ] [发送]│
└─────────────────────────┘
```

**关键交互:**
- 首次进入显示欢迎语 (从机构配置读取)
- AI 回答以流式输出 (SSE)，逐字显示
- 用户发送 3 条以上消息后，AI 自然引导留资
- 留资触发方式：AI 主动引导 + 浮动「预约试听」按钮 (第 5 轮后显示)
- 留资表单：微信/手机号 (二选一必填) + 姓名 (选填)
- 提交后显示「顾问会在30分钟内联系您」

### 2.2 管理后台 `/admin`

**布局:**
```
┌────────┬────────────────────────────────────┐
│        │  线索管理                  [配置入口] │
│ 导航栏  ├────────────────────────────────────┤
│        │                                    │
│ 线索    │  🔴 张三  计算机专升本  92分  刚刚    │
│ 课程    │  🟡 李四  会计专升本    75分  2小时前 │
│ FAQ    │  🟢 王五  英语专升本    45分  昨天    │
│ 设置    │                                    │
│        │  [筛选: 意向等级 ▼] [搜索: ____]     │
└────────┴────────────────────────────────────┘
```

**线索详情页:**
```
┌──────────────────────────────────────────┐
│ ← 线索详情                               │
├──────────────────────────────────────────┤
│ 用户画像                                  │
│  年级: 大二 │ 专业: 计算机 │ 基础: 较差    │
│  目标: 专升本 │ 省份: 河南 │ 预算: 3000-5000│
│  每周学习时间: 10h │ 联系方式: wx_zhangsan │
├──────────────────────────────────────────┤
│ 意向评分: 92/100  [████████████████░░]    │
│ 意向等级: 🔴 高意向                        │
├──────────────────────────────────────────┤
│ 推荐班型: 基础强化班 (¥4,980)              │
│ 匹配度: 85%                              │
├──────────────────────────────────────────┤
│ AI 咨询摘要                               │
│  用户大二计算机专业，英语基础差，想考       │
│  计算机专升本，对基础强化班感兴趣，已       │
│  主动询问价格和试听安排...                 │
├──────────────────────────────────────────┤
│ 📋 顾问跟进话术                    [复制] │
│ ┌────────────────────────────────────┐   │
│ │ 张同学你好！我是XX教育的王老师，     │   │
│ │ 感谢你对我们专升本课程的关注。      │   │
│ │ 了解到你是大二计算机专业，英语基础   │   │
│ │ 比较薄弱，想考计算机专升本。         │   │
│ │                                    │   │
│ │ 建议你从现在开始上我们的基础强化班，│   │
│ │ 每周10小时的学习时间配合课程完全     │   │
│ │ 来得及。这个班针对英语薄弱的同学    │   │
│ │ 从零开始，搭配计算机专业课辅导。    │   │
│ │                                    │   │
│ │ 我先发你一份试听课安排，你可以       │   │
│ │ 免费体验一下，觉得合适再决定？      │   │
│ └────────────────────────────────────┘   │
├──────────────────────────────────────────┤
│ 完整对话记录                              │
│ [可展开查看 AI 与用户的全部对话]           │
└──────────────────────────────────────────┘
```

### 2.3 机构配置页 `/admin/config`

**三个 Tab:**

**Tab 1: 课程管理**
- 课程列表 (名称、价格、适合人群、课时、上课方式)
- 新增/编辑/删除课程
- 设置「主推课程」标记

**Tab 2: FAQ 管理**
- 问答对列表 (问题、回答、分类)
- 按分类筛选 (课程相关、价格相关、上课相关、退费政策等)

**Tab 3: 机构信息**
- 机构名称、Logo、简介
- 咨询欢迎语
- 联系方式、地址
- AI 性格设定 (严格/友好/专业)
- 留资引导话术模板

---

## 3. 数据库设计 (Prisma Schema)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}

/// 机构
model Institution {
  id          String   @id @default(cuid())
  name        String                          // 机构名称
  logoUrl     String?                         // Logo URL
  description String?                         // 机构简介
  welcomeMsg  String   @default("你好！请问你想了解什么课程？") // 欢迎语
  contactInfo String?                         // 联系方式
  address     String?                         // 地址
  aiPersonality String @default("friendly")   // AI 性格: friendly/professional/strict
  leadCapturePrompt String @default("为了更好地为你服务，方便留个微信或手机号吗？") // 留资引导话术
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  courses     Course[]
  faqs        FAQ[]
  conversations Conversation[]
  leads       Lead[]
  adminUsers  AdminUser[]
}

/// 管理员
model AdminUser {
  id            String   @id @default(cuid())
  institutionId String
  username      String   @unique
  passwordHash  String
  role          String   @default("admin")  // admin / advisor
  createdAt     DateTime @default(now())

  institution   Institution @relation(fields: [institutionId], references: [id])
}

/// 课程
model Course {
  id            String   @id @default(cuid())
  institutionId String
  name          String                     // 课程名称
  price         Int                        // 价格 (分)
  priceDisplay  String                     // "¥4,980"
  description   String                     // 课程描述
  targetAudience String                    // 适合人群描述
  duration      String                     // "3个月" / "6个月"
  classSize     String?                    // "小班15人"
  schedule      String?                    // "周末班/晚班"
  isFeatured    Boolean  @default(false)   // 主推标记
  tags          String?                    // JSON: ["基础强化","英语"]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  institution   Institution @relation(fields: [institutionId], references: [id])

  @@index([institutionId])
}

/// FAQ
model FAQ {
  id            String   @id @default(cuid())
  institutionId String
  question      String                     // 问题
  answer        String                     // 标准回答
  category      String                     // 分类: price/schedule/refund/general
  createdAt     DateTime @default(now())

  institution   Institution @relation(fields: [institutionId], references: [id])

  @@index([institutionId, category])
}

/// 对话
model Conversation {
  id            String   @id @default(cuid())
  institutionId String
  visitorId     String                     // 访客唯一标识 (基于 session)
  userAgent     String?                    // 设备信息
  source        String?                    // 来源: qrcode/link/wechat/douyin
  status        String   @default("active") // active/captured/closed
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  institution   Institution @relation(fields: [institutionId], references: [id])
  messages      Message[]
  lead          Lead?

  @@index([institutionId, status])
  @@index([visitorId])
}

/// 对话消息
model Message {
  id              String   @id @default(cuid())
  conversationId  String
  role            String                   // user / assistant / system
  content         String                   // 消息内容
  extractedInfo   String?                  // JSON: 本轮提取到的用户信息
  createdAt       DateTime @default(now())

  conversation    Conversation @relation(fields: [conversationId], references: [id])

  @@index([conversationId, createdAt])
}

/// 线索 (留资后生成)
model Lead {
  id              String   @id @default(cuid())
  institutionId   String
  conversationId  String   @unique

  // 用户画像 (从对话中 AI 提取)
  contactType     String?                  // wechat / phone
  contactValue    String?                  // 微信号或手机号
  name            String?                  // 姓名
  grade           String?                  // 年级/学历: 大二、高三
  major           String?                  // 专业
  targetExam      String?                  // 目标考试
  province        String?                  // 省份
  studyTimePerWeek String?                 // 每周学习时间
  foundation      String?                  // 基础水平: 差/一般/好
  budget          String?                  // 预算范围
  trialInterest   Boolean?                 // 是否想试听
  otherNotes      String?                  // 其他备注

  // AI 分析结果
  score           Int      @default(0)     // 意向评分 0-100
  scoreLevel      String   @default("low") // high/medium/low
  recommendedCourseId String?              // 推荐课程 ID
  recommendedCourseName String?            // 推荐课程名称
  matchScore      Int?                     // 匹配度百分比
  summary         String?                  // AI 摘要
  followUpScript  String?                  // 顾问跟进话术

  status          String   @default("new") // new/contacted/converted/lost
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  institution     Institution  @relation(fields: [institutionId], references: [id])
  conversation    Conversation @relation(fields: [conversationId], references: [id])

  @@index([institutionId, score])
  @@index([institutionId, status])
  @@index([institutionId, createdAt])
}
```

---

## 4. AI 对话引擎设计

### 4.1 System Prompt 结构

```
[System Prompt] = 三层结构

第一层: 角色定义 (固定)
  "你是 {机构名} 的 AI 学习顾问。你的任务是：
   1. 回答用户关于课程的问题
   2. 了解用户的学习需求和背景
   3. 推荐最适合的课程
   4. 引导用户预约试听或留下联系方式
   你必须基于以下机构资料来回答，不要编造不存在的课程或价格。"

第二层: 机构资料 (动态，从数据库读取)
  - 机构基本信息
  - 课程列表 (名称、价格、适合人群、课时)
  - FAQ 问答对
  - 机构特色和优势

第三层: 行为规则 (固定)
  - 信息提取清单
  - 回答规范
  - 留资引导策略
  - 禁止事项
```

### 4.2 信息提取清单 (AI 在每次回答时同步提取)

```typescript
const EXTRACTION_SCHEMA = {
  grade: "年级/学历 (大一/大二/大三/专升本/高三/...)",
  major: "专业方向",
  targetExam: "目标考试 (专升本/考研/高考/...)",
  province: "所在省份",
  foundation: "自我评估的基础水平 (差/一般/好)",
  studyTimePerWeek: "每周可投入学习时间",
  budget: "预算范围",
  trialInterest: "是否对试听感兴趣 (boolean)",
  contactIntent: "是否主动询问联系方式/报名 (boolean)",
  urgency: "紧迫度 (high: 明确要报名/着急, medium: 有计划, low: 随便看看)",
};
```

### 4.3 对话状态机

```
                    ┌───────────┐
                    │   START   │ ← 用户首次进入
                    └─────┬─────┘
                          │
                          ▼
                 ┌────────────────┐
                 │  GREETING      │ ← 发送欢迎语，询问需求
                 └───────┬────────┘
                         │
                         ▼
            ┌─────────────────────────┐
            │   QUALIFYING (追问阶段)  │ ← AI 回答 + 主动追问
            │   - 解答课程问题          │   信息提取清单逐步填充
            │   - 追问年级/专业/目标    │
            │   - 追问基础/预算/时间    │
            └────────────┬────────────┘
                         │
                条件触发: 信息充足度 >= 60% 且 轮次 >= 3
                         │
                         ▼
            ┌─────────────────────────┐
            │   RECOMMENDING          │ ← AI 给出明确推荐
            │   - 推荐具体班型         │
            │   - 说明匹配理由         │
            │   - 报价                │
            └────────────┬────────────┘
                         │
                         ▼
            ┌─────────────────────────┐
            │   CAPTURING (留资阶段)   │ ← 引导留资
            │   - "方便留个微信吗？"    │
            │   - 弹出留资表单         │
            └────────────┬────────────┘
                         │
                    用户提交留资
                         │
                         ▼
            ┌─────────────────────────┐
            │   CONVERTED             │ ← 感谢 + 提示
            │   - "顾问30分钟内联系你"  │
            │   - 生成线索记录          │
            └─────────────────────────┘
```

### 4.4 留资触发策略

**主动引导条件 (满足任一即触发):**
1. 已完成 5 轮以上对话
2. 信息提取覆盖 >= 4 个字段
3. 用户主动表达报名意向 ("怎么报名" / "多少钱" / "在哪上课")
4. 用户询问试听 ("能试听吗" / "有免费课吗")

**引导话术 (由 AI 选择合适时机自然插入):**
- "你的情况很适合基础强化班，方便留个微信，我把详细的课程安排发给你看看？"
- "为了不错过试听名额，要不留个手机号？我们的老师会第一时间联系你。"
- "我看你挺有兴趣的，加个微信我帮你预约下周的免费试听课？"

**留资表单弹出时机:**
- AI 在回复中输出 `[LEAD_CAPTURE]` 标记时，前端显示浮层表单
- 或用户点击底部浮动的「预约试听」按钮

### 4.5 API 调用设计

**POST `/api/conversations/[id]/messages`**

```typescript
// 请求
{
  content: "我是大二的，英语基础比较差，想考计算机专升本"
}

// 响应 (SSE 流)
event: message
data: {"type": "text", "content": "来得及的！大二开始准备时间非常充裕。"}

event: message
data: {"type": "text", "content": "计算机专升本一般考英语和专业课，英语基础差的话建议从基础开始系统学习。"}

event: message
data: {"type": "text", "content": "方便告诉我你在哪个省份？不同省份的考试科目和难度不太一样。"}

event: extraction
data: {"grade": "大二", "major": "计算机", "targetExam": "计算机专升本", "foundation": "差"}

event: recommendation
data: {"courseId": "xxx", "courseName": "基础强化班", "matchScore": 85}

event: done
data: {"leadCaptureSuggested": false}
```

---

## 5. 线索评分逻辑

### 5.1 评分维度 (满分 100)

```typescript
function calculateLeadScore(lead: Lead, conversation: Message[]): number {
  let score = 0;

  // 维度 1: 信息完整度 (最高 30 分)
  const fields = [lead.grade, lead.major, lead.targetExam, lead.province,
                  lead.foundation, lead.budget, lead.studyTimePerWeek];
  const filledCount = fields.filter(Boolean).length;
  score += Math.round((filledCount / fields.length) * 30);

  // 维度 2: 意向信号 (最高 40 分)
  if (lead.trialInterest) score += 10;      // 想试听
  if (lead.contactValue) score += 15;       // 留了联系方式
  if (lead.contactIntent) score += 15;      // 主动问过报名/价格

  // 维度 3: 互动深度 (最高 20 分)
  const userMsgCount = conversation.filter(m => m.role === 'user').length;
  if (userMsgCount >= 10) score += 20;
  else if (userMsgCount >= 6) score += 15;
  else if (userMsgCount >= 3) score += 10;
  else score += 5;

  // 维度 4: 预算匹配度 (最高 10 分)
  if (lead.budget && lead.recommendedCourseId) {
    // AI 在对话中会评估预算是否匹配推荐课程
    score += 10; // 简化：只要预算和推荐课程都存在就给满分
  }

  return Math.min(score, 100);
}

function getScoreLevel(score: number): string {
  if (score >= 80) return 'high';    // 🔴 高意向
  if (score >= 50) return 'medium';  // 🟡 中意向
  return 'low';                      // 🟢 低意向
}
```

### 5.2 线索状态流转

```
new → contacted → converted
                → lost
```

---

## 6. 顾问跟进话术生成

**输入:** 用户画像 + 对话记录 + 推荐课程
**输出:** 微信跟进话术 (200-300字)

**Prompt:**
```
你是招生顾问的话术助手。根据以下信息，生成一段微信跟进话术。

要求:
1. 称呼用用户姓名（如有）或"同学"
2. 先表达感谢，再提及用户的核心需求
3. 强调推荐课程与用户情况的匹配点
4. 提出具体的下一步行动（试听/发资料/电话沟通）
5. 语气亲切但不油腻，不要用"亲"、"宝"等称呼
6. 控制在200-300字

用户画像: {画像JSON}
AI咨询摘要: {摘要}
推荐课程: {课程信息}
```

---

## 7. 技术栈选择

| 层 | 技术 | 理由 |
|---|------|------|
| 前端框架 | Next.js 15 (App Router) | SSR + API Routes 一体化，部署简单 |
| 语言 | TypeScript | 类型安全 |
| 样式 | Tailwind CSS + shadcn/ui | 快速搭建，移动端友好 |
| 数据库 | SQLite (Prisma ORM) | MVP 阶段零配置，后续可迁移 PostgreSQL |
| AI | Claude API (Claude Sonnet) | 性价比高，中文能力强 |
| 流式输出 | SSE (Server-Sent Events) | 简单可靠，Next.js 原生支持 |
| 部署 | Vercel (前端) + 本地开发 | 免费额度足够 demo |
| 认证 | 简单 session (MVP 阶段) | 先跑通核心链路 |

---

## 8. 项目目录结构

```
jp-agent/
├── prisma/
│   ├── schema.prisma           # 数据库 schema
│   ├── seed.ts                 # 种子数据 (专升本 demo)
│   └── dev.db                  # SQLite 数据库文件
├── src/
│   ├── app/
│   │   ├── layout.tsx          # 全局布局
│   │   ├── page.tsx            # 首页 (重定向到 admin)
│   │   ├── chat/
│   │   │   └── [id]/
│   │   │       └── page.tsx    # H5 咨询页 (客户端组件)
│   │   ├── admin/
│   │   │   ├── layout.tsx      # 后台布局 (侧边栏)
│   │   │   ├── page.tsx        # 线索列表
│   │   │   ├── leads/
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx # 线索详情
│   │   │   ├── courses/
│   │   │   │   └── page.tsx    # 课程管理
│   │   │   ├── faqs/
│   │   │   │   └── page.tsx    # FAQ 管理
│   │   │   └── config/
│   │   │       └── page.tsx    # 机构配置
│   │   └── api/
│   │       ├── conversations/
│   │       │   ├── route.ts               # POST 创建对话
│   │       │   └── [id]/
│   │       │       ├── messages/
│   │       │       │   └── route.ts       # POST 发消息 (SSE 流式响应)
│   │       │       └── lead/
│   │       │           └── route.ts       # POST 提交留资
│   │       ├── leads/
│   │       │   ├── route.ts               # GET 线索列表
│   │       │   └── [id]/
│   │       │       └── route.ts           # GET 线索详情
│   │       ├── courses/
│   │       │   └── route.ts               # CRUD 课程
│   │       └── faqs/
│   │           └── route.ts               # CRUD FAQ
│   ├── lib/
│   │   ├── db.ts               # Prisma 客户端实例
│   │   ├── ai/
│   │   │   ├── prompts.ts      # System Prompt 构建
│   │   │   ├── chat.ts         # 对话引擎 (调 Claude API)
│   │   │   ├── extractor.ts    # 信息提取 & 画像更新
│   │   │   ├── scorer.ts       # 线索评分
│   │   │   └── followup.ts     # 跟进话术生成
│   │   └── utils.ts            # 工具函数
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatWindow.tsx   # 对话主窗口
│   │   │   ├── MessageBubble.tsx# 消息气泡
│   │   │   ├── ChatInput.tsx    # 输入框
│   │   │   ├── LeadForm.tsx     # 留资表单弹层
│   │   │   └── TypingIndicator.tsx # 打字动画
│   │   ├── admin/
│   │   │   ├── Sidebar.tsx      # 侧边栏导航
│   │   │   ├── LeadCard.tsx     # 线索卡片
│   │   │   ├── ScoreBadge.tsx   # 意向评分标签
│   │   │   ├── CourseForm.tsx   # 课程编辑表单
│   │   │   └── FaqForm.tsx      # FAQ 编辑表单
│   │   └── ui/                  # shadcn/ui 组件
│   └── types/
│       └── index.ts             # 类型定义
├── public/
│   └── favicon.ico
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
└── .env.local                   # CLAUDE_API_KEY 等环境变量
```

---

## 9. 种子数据 (专升本 Demo)

### 9.1 机构数据
```
机构名: 启航专升本教育
欢迎语: 你好！欢迎咨询启航专升本教育 👋 我是你的 AI 学习顾问，有任何关于专升本的问题都可以问我，比如课程安排、报名条件、考试科目等。请问你想了解什么？
AI性格: friendly
留资话术: 为了不错过试听名额，方便留个微信或手机号，我们的老师会第一时间联系你安排免费试听课~
```

### 9.2 课程数据 (5门)
```
1. 基础强化班 - ¥4,980
   适合: 基础薄弱、大一大二开始备考的学生
   内容: 英语零基础起步 + 专业课入门，小班20人，6个月

2. 冲刺提高班 - ¥3,580
   适合: 有一定基础、考前4-6个月的学生
   内容: 真题精讲 + 模拟训练，小班25人，4个月

3. VIP 协议班 - ¥12,800
   适合: 目标名校、要求保过的同学
   内容: 1对1答疑 + 全程跟踪 + 不过退费，8个月

4. 英语单科班 - ¥2,280
   适合: 只需补英语的同学
   内容: 英语词汇/语法/阅读专项突破，4个月

5. 考前押题班 - ¥980
   适合: 已有基础、考前1-2个月冲刺
   内容: 历年真题解析 + 押题预测，2周
```

### 9.3 FAQ 数据 (10条)
```
Q: 专升本考试难吗？
A: 专升本考试难度适中，比高考简单。只要认真备考，大部分同学都能考上。我们往年的学员上岸率在85%以上。

Q: 什么时候开始准备比较好？
A: 建议大二开始准备，时间充裕，压力小。大三开始也可以，但需要更密集的学习计划。越早开始，基础越扎实。

Q: 可以跨专业报考吗？
A: 大部分省份可以跨专业，但部分院校有限制。建议先确定目标院校和专业，再制定学习计划。

Q: 上课形式是什么？线上还是线下？
A: 我们提供线上+线下两种模式。线下小班面授在各校区，线上直播课可以回放。两种模式课程内容一样。

Q: 你们的师资怎么样？
A: 我们的老师都是硕士以上学历，有3年以上专升本教学经验。英语老师是海外留学背景，专业课老师是目标院校毕业。

Q: 试听课怎么安排？
A: 我们每周都有免费试听课，线上线下都可以参加。一般提前1-2天预约就能安排上。

Q: 如果没考上可以退费吗？
A: VIP协议班有退费保障。其他班型我们提供免费重修一次的机会，相当于双重保障。

Q: 学费可以分期吗？
A: 可以分期，支持花呗、信用卡分期，也支持分三期支付，无利息。

Q: 在哪些城市有校区？
A: 目前在郑州、武汉、西安、成都设有线下校区。线上课程全国都可以报名。

Q: 考试一般考什么科目？
A: 一般考英语+专业课，具体科目因省份和专业而异。你告诉我省份和专业，我帮你查具体的考试科目。
```

---

## 10. 关键设计决策

| 决策 | 选择 | 理由 |
|------|------|------|
| 数据库 | SQLite | MVP 阶段零配置，单文件，后续迁移 PostgreSQL 只需改一行 |
| AI 模型 | Claude Sonnet | 中文理解强，性价比高，支持 function calling |
| 流式输出 | SSE | 比 WebSocket 简单，Next.js 原生支持 |
| 前后端一体 | Next.js App Router | 部署简单，API 和页面在同一项目 |
| 认证 | 简单密码 | MVP 不做复杂 OAuth |
| 部署 | 本地开发优先 | 先跑通核心链路 |

---

## 11. MVP 边界 (不做什么)

- 不对接微信/小红书/抖音 API
- 不做多租户 SaaS (单机构 demo)
- 不做复杂认证和权限体系
- 不做支付功能
- 不做复杂的消息推送
- 不做数据导出 (Excel)
- 不做 A/B 测试
- 不做用户行为追踪 (埋点)
- 不做国际化
- 不做移动端 App

---

## 12. 成功标准

1. 用户能在 H5 页面与 AI 流畅对话，获得有价值的课程推荐
2. AI 能在对话中自然地提取用户画像信息
3. 用户留资后，后台能看到完整的线索信息
4. AI 生成的跟进话术能让顾问直接复制使用
5. 整个流程从"扫码咨询"到"顾问看到线索" < 5 分钟
