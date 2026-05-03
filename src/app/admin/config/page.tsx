'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { aiPersonalityLabelMap } from '@/lib/labels'

// 机构信息（从种子数据读取，实际应从 API 获取）
const institutionInfo = {
  name: '启航专升本教育',
  description: '专注专升本培训10年，累计帮助2万+学员成功上岸',
  contactInfo: '400-888-9999',
  address: '郑州市金水区文化路100号',
  aiPersonality: 'friendly',
  welcomeMsg: '你好！欢迎咨询启航专升本教育 👋 我是你的 AI 学习顾问，有任何关于专升本的问题都可以问我，比如课程安排、报名条件、考试科目等。请问你想了解什么？',
  leadCapturePrompt: '为了不错过试听名额，方便留个微信或手机号，我们的老师会第一时间联系你安排免费试听课~',
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-4 py-3">
      <span className="w-24 shrink-0 text-sm font-medium text-gray-500">{label}</span>
      <span className="text-sm text-gray-900">{value}</span>
    </div>
  )
}

export default function ConfigPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">系统设置</h1>
        <p className="mt-1 text-sm text-gray-500">
          管理机构信息、AI 咨询配置和留资话术
        </p>
      </div>

      <div className="space-y-6">
        {/* 机构信息 */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-gray-900">
              机构信息
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="divide-y divide-gray-100">
              <InfoRow label="机构名称" value={institutionInfo.name} />
              <InfoRow label="机构简介" value={institutionInfo.description} />
              <InfoRow label="联系电话" value={institutionInfo.contactInfo} />
              <InfoRow label="机构地址" value={institutionInfo.address} />
            </div>
          </CardContent>
        </Card>

        {/* AI 咨询设置 */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-gray-900">
              AI 咨询设置
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="divide-y divide-gray-100">
              <div className="flex items-start gap-4 py-3">
                <span className="w-24 shrink-0 text-sm font-medium text-gray-500">AI 性格</span>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  {aiPersonalityLabelMap[institutionInfo.aiPersonality] || institutionInfo.aiPersonality}
                </Badge>
              </div>
              <div className="py-3">
                <span className="block w-24 shrink-0 text-sm font-medium text-gray-500 mb-2">欢迎语</span>
                <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700 leading-relaxed">
                  {institutionInfo.welcomeMsg}
                </div>
              </div>
              <div className="py-3">
                <span className="block w-24 shrink-0 text-sm font-medium text-gray-500 mb-2">留资引导话术</span>
                <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700 leading-relaxed">
                  {institutionInfo.leadCapturePrompt}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 数据概况 */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-gray-900">
              数据概况
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-4 gap-4">
              {[
                { label: '总线索数', value: '—', icon: '📋' },
                { label: '课程数量', value: '5', icon: '📚' },
                { label: 'FAQ 数量', value: '10', icon: '❓' },
                { label: '总对话数', value: '—', icon: '💬' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center gap-3 rounded-lg border border-gray-100 p-4"
                >
                  <span className="text-2xl">{stat.icon}</span>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-xs text-gray-500">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
