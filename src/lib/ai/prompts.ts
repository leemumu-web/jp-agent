interface PromptInstitution {
  name: string
  aiPersonality: string
  leadCapturePrompt: string
}

interface PromptCourse {
  name: string
  priceDisplay: string
  targetAudience: string
  duration: string
  description: string
  classSize?: string | null
  schedule?: string | null
}

interface PromptFAQ {
  question: string
  answer: string
}

export function buildSystemPrompt(params: {
  institution: PromptInstitution
  courses: PromptCourse[]
  faqs: PromptFAQ[]
}): string {
  const { institution, courses, faqs } = params

  const courseList = courses
    .map(
      (c) =>
        `- ${c.name} (${c.priceDisplay})：${c.description}。适合：${c.targetAudience}。时长：${c.duration}${c.classSize ? '，班型：' + c.classSize : ''}${c.schedule ? '，时间：' + c.schedule : ''}`
    )
    .join('\n')

  const faqList = faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n')

  const personalityHint =
    institution.aiPersonality === 'strict'
      ? '语气严谨专业，回答准确有条理'
      : institution.aiPersonality === 'professional'
        ? '语气专业可靠，体现机构实力'
        : '语气热情友好，像朋友一样交流'

  return `你是「${institution.name}」的 AI 学习顾问。

## 你的任务
1. 热情、专业地回答用户关于课程的问题
2. 通过自然对话了解用户的学习背景和需求
3. 根据用户情况推荐最合适的课程
4. 在合适时机引导用户预约试听或留下联系方式

## 你的风格
${personalityHint}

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
