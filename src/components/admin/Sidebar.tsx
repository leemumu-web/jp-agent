'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/admin', label: '线索管理', icon: '📋' },
  { href: '/admin/courses', label: '课程管理', icon: '📚' },
  { href: '/admin/faqs', label: '常见问题', icon: '❓' },
  { href: '/admin/config', label: '系统设置', icon: '⚙️' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-60 flex-col bg-[#1e293b] text-white">
      {/* 机构标识 */}
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500 text-lg">
          🎓
        </div>
        <div>
          <div className="text-sm font-semibold leading-tight">启航专升本教育</div>
          <div className="text-xs text-white/50">AI 招生咨询系统</div>
        </div>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const isActive =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              )}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* 底部信息 */}
      <div className="border-t border-white/10 px-5 py-4">
        <div className="text-xs text-white/40">管理员</div>
        <div className="text-sm text-white/70">admin</div>
      </div>
    </aside>
  )
}
