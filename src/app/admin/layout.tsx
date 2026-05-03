import { Sidebar } from '@/components/admin/Sidebar'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen bg-[#f7f8fa]">
      <Sidebar />
      <main className="flex-1 ml-60 overflow-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
