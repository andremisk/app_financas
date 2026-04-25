'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'
import { Transaction, TransactionFormData, INCOME_CATEGORIES, EXPENSE_CATEGORIES, Category } from '@/types'
import { cn } from '@/lib/utils'

interface TransactionFormProps {
  transaction?: Transaction
  onSuccess?: () => void
}

export function TransactionForm({ transaction, onSuccess }: TransactionFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState<TransactionFormData>({
    type: transaction?.type || 'expense',
    amount: transaction?.amount || 0,
    description: transaction?.description || '',
    category: transaction?.category || 'Alimentação',
    date: transaction?.date || new Date().toISOString().split('T')[0],
  })

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  const handleTypeChange = (type: 'income' | 'expense') => {
    const defaultCategory = type === 'income' ? 'Salário' : 'Alimentação'
    setForm((prev) => ({ ...prev, type, category: defaultCategory }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (form.amount <= 0) {
      setError('O valor deve ser maior que zero.')
      return
    }

    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (transaction) {
      const { error } = await supabase
        .from('transactions')
        .update({
          type: form.type,
          amount: form.amount,
          description: form.description,
          category: form.category,
          date: form.date,
        })
        .eq('id', transaction.id)
        .eq('user_id', user.id)

      if (error) {
        setError('Erro ao atualizar transação.')
        setLoading(false)
        return
      }
    } else {
      const { error } = await supabase.from('transactions').insert({
        user_id: user.id,
        type: form.type,
        amount: form.amount,
        description: form.description,
        category: form.category,
        date: form.date,
      })

      if (error) {
        setError('Erro ao registrar transação.')
        setLoading(false)
        return
      }
    }

    setLoading(false)
    if (onSuccess) onSuccess()
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      {/* Type toggle */}
      <div className="space-y-2">
        <Label>Tipo</Label>
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
          {(['expense', 'income'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleTypeChange(type)}
              className={cn(
                'py-2 px-4 rounded-md text-sm font-medium transition-all',
                form.type === type
                  ? type === 'income'
                    ? 'bg-green-600 text-white shadow-sm'
                    : 'bg-red-500 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              {type === 'income' ? 'Receita' : 'Despesa'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="amount">Valor (R$)</Label>
        <Input
          id="amount"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0,00"
          value={form.amount || ''}
          onChange={(e) => setForm((prev) => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
          required
          disabled={loading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Input
          id="description"
          type="text"
          placeholder="Ex: Supermercado, Salário..."
          value={form.description}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          required
          disabled={loading}
        />
      </div>

      <div className="space-y-2">
        <Label>Categoria</Label>
        <Select
          value={form.category}
          onValueChange={(val) => val && setForm((prev) => ({ ...prev, category: val as Category }))}
          disabled={loading}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="date">Data</Label>
        <Input
          id="date"
          type="date"
          value={form.date}
          onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
          required
          disabled={loading}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          className={cn(
            'flex-1',
            form.type === 'income' ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'
          )}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {transaction ? 'Salvando...' : 'Registrando...'}
            </>
          ) : (
            transaction ? 'Salvar alterações' : 'Registrar transação'
          )}
        </Button>
      </div>
    </form>
  )
}
