import Link from 'next/link'
import { db } from '@/lib/db'

export default async function Home() {
  const institution = await db.institution.findFirst({
    select: { id: true, name: true },
  })

  return (
    <div className="min-h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-lg w-full space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">AI 招生咨询系统</h1>
          <p className="mt-2 text-gray-500">面向中小教培机构的智能招生助手</p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">H5 咨询页预览</h2>
          <p className="text-sm text-gray-600">
            将下方链接生成二维码，投放到朋友圈、公众号、小红书等渠道，用户扫码即可开始 AI 咨询。
          </p>
          {institution ? (
            <div className="flex items-center gap-3 rounded-lg bg-blue-50 p-3">
              <code className="flex-1 text-sm text-blue-800 break-all">
                /chat/{institution.id}
              </code>
              <Link
                href={`/chat/${institution.id}`}
                target="_blank"
                className="shrink-0 rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                打开
              </Link>
            </div>
          ) : (
            <p className="text-sm text-amber-600">尚未配置机构信息，请先在后台完成设置。</p>
          )}
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">使用说明</h2>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
            <li>在「课程管理」中添加你的课程和班型信息</li>
            <li>在「FAQ 管理」中录入常见问题和标准回答</li>
            <li>在「机构设置」中配置 AI 性格和留资话术</li>
            <li>将 H5 咨询链接投放到引流渠道</li>
            <li>用户咨询后自动生成线索，在「线索管理」中查看跟进</li>
          </ol>
        </div>

        <div className="text-center">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-800"
          >
            进入管理后台
          </Link>
        </div>
      </div>
    </div>
  )
}
