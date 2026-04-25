import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { SummaryCards } from '@/components/dashboard/summary-cards'
import { CategoryChart } from '@/components/dashboard/category-chart'
import { RecentTransactions } from '@/components/dashboard/recent-transactions'
import { MonthSelector } from '@/components/dashboard/month-selector'
import { Transaction, MonthlySummary, CategoryExpense } from '@/types'
import { getCurrentMonth, getMonthLabel } from '@/lib/utils'

interface DashboardPageProps {
  searchParams: Promise<{ month?: string }>
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const { month } = await searchParams
  const selectedMonth = month || getCurrentMonth()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [year, monthNum] = selectedMonth.split('-')
  const startDate = `${year}-${monthNum}-01`
  const endDate = new Date(parseInt(year), parseInt(monthNum), 0).toISOString().split('T')[0]

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user.id)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: false })

  const txList: Transaction[] = transactions || []

  const summary: MonthlySummary = txList.reduce(
    (acc, tx) => {
      if (tx.type === 'income') acc.totalIncome += tx.amount
      else acc.totalExpenses += tx.amount
      return acc
    },
    { totalIncome: 0, totalExpenses: 0, balance: 0 }
  )
  summary.balance = summary.totalIncome - summary.totalExpenses

  const expenseMap: Record<string, number> = {}
  txList
    .filter((tx) => tx.type === 'expense')
    .forEach((tx) => {
      expenseMap[tx.category] = (expenseMap[tx.category] || 0) + tx.amount
    })

  const categoryData: CategoryExpense[] = Object.entries(expenseMap)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: summary.totalExpenses > 0 ? (amount / summary.totalExpenses) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount)

  const recentTransactions = txList.slice(0, 5)

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1 capitalize">{getMonthLabel(selectedMonth)}</p>
        </div>
        <MonthSelector currentMonth={selectedMonth} />
      </div>

      <SummaryCards summary={summary} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryChart data={categoryData} />
        <RecentTransactions transactions={recentTransactions} />
      </div>
    </div>
  )
}
