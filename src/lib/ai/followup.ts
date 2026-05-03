import Anthropic from '@anthropic-ai/sdk'
import type { UserProfile } from '@/types'

const client = new Anthropic()

export async function generateFollowUpScript(params: {
  profile: UserProfile
  summary: string
  recommendedCourse: string
  coursePrice: string
  userName?: string
}): Promise<string> {
  const { profile, summary, recommendedCourse, coursePrice, userName } = params

  const response = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
    max_tokens: 512,
    messages: [
      {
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

请直接输出话术内容，不要加任何前缀说明。`,
      },
    ],
  })

  const block = response.content[0]
  return block.type === 'text' ? block.text : ''
}
