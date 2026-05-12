import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { LayoutDashboard, Users, FileText, LogOut, Settings } from 'lucide-react'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return redirect('/login')
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-white hidden md:flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold text-slate-800">상담 관리 시스템</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <NavItem href="/dashboard" icon={<LayoutDashboard size={20} />} label="대시보드" />
          <NavItem href="/clients" icon={<Users size={20} />} label="내담자 관리" />
          <NavItem href="/journals/new" icon={<FileText size={20} />} label="상담 일지 작성" />
        </nav>
        <div className="p-4 border-t space-y-2">
          <div className="px-3 py-2 text-xs font-medium text-slate-500 truncate">
            {user.email}
          </div>
          <form action="/auth/signout" method="post">
            <Button variant="ghost" className="w-full justify-start text-slate-600 hover:text-red-600 hover:bg-red-50" type="submit">
              <LogOut size={20} className="mr-3" />
              로그아웃
            </Button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 border-b bg-white flex items-center justify-between px-6 md:px-8">
          <div className="md:hidden">
            <h1 className="text-lg font-bold">상담 관리</h1>
          </div>
          <div className="flex-1"></div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon">
              <Settings size={20} />
            </Button>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}

function NavItem({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
    >
      <span className="mr-3 text-slate-400">{icon}</span>
      {label}
    </Link>
  )
}
