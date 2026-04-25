import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { TransactionDialog } from '@/components/transactions/transaction-dialog'
import { TransactionsList } from '@/components/transactions/transactions-list'
import { MonthSelector } from '@/components/dashboard/month-selector'
import { Transaction } from '@/types'
import { getCurrentMonth, getMonthLabel } from '@/lib/utils'

interface TransactionsPageProps {
  searchParams: Promise<{ month?: string }>
}

export default async function TransactionsPage({ searchParams }: TransactionsPageProps) {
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

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transações</h1>
          <p className="text-sm text-slate-500 mt-1 capitalize">{getMonthLabel(selectedMonth)}</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <MonthSelector currentMonth={selectedMonth} />
          <TransactionDialog />
        </div>
      </div>

      <TransactionsList transactions={txList} />
    </div>
  )
}
