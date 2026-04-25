'use client'

import { useRouter, usePathname } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getMonthLabel } from '@/lib/utils'

interface MonthSelectorProps {
  currentMonth: string
}

export function MonthSelector({ currentMonth }: MonthSelectorProps) {
  const router = useRouter()
  const pathname = usePathname()

  const navigate = (direction: -1 | 1) => {
    const [year, month] = currentMonth.split('-').map(Number)
    const date = new Date(year, month - 1 + direction, 1)
    const newMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    router.push(`${pathname}?month=${newMonth}`)
  }

  const isCurrentMonth = currentMonth === new Date().toISOString().slice(0, 7)

  return (
    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-1 py-1">
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0"
        onClick={() => navigate(-1)}
      >
        <ChevronLeft className="w-4 h-4" />
      </Button>
      <span className="text-sm font-medium text-slate-700 min-w-36 text-center capitalize">
        {getMonthLabel(currentMonth)}
      </span>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0"
        onClick={() => navigate(1)}
        disabled={isCurrentMonth}
      >
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  )
}
