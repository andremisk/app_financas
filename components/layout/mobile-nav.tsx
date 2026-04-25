'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { TrendingUp, LayoutDashboard, ArrowLeftRight, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'

export function MobileNav() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 z-20">
      <nav className="flex items-center justify-around py-2">
        <Link
          href="/dashboard"
          className={cn(
            'flex flex-col items-center gap-1 px-4 py-2 rounded-lg text-xs font-medium transition-colors',
            pathname === '/dashboard' ? 'text-blue-600' : 'text-slate-500'
          )}
        >
          <LayoutDashboard className="w-5 h-5" />
          Dashboard
        </Link>
        <Link
          href="/transactions"
          className={cn(
            'flex flex-col items-center gap-1 px-4 py-2 rounded-lg text-xs font-medium transition-colors',
            pathname === '/transactions' ? 'text-blue-600' : 'text-slate-500'
          )}
        >
          <ArrowLeftRight className="w-5 h-5" />
          Transações
        </Link>
        <button
          onClick={handleLogout}
          className="flex flex-col items-center gap-1 px-4 py-2 rounded-lg text-xs font-medium text-slate-500"
        >
          <LogOut className="w-5 h-5" />
          Sair
        </button>
      </nav>
    </div>
  )
}
