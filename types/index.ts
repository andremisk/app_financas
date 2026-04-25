export type TransactionType = 'income' | 'expense'

export type Category =
  | 'Alimentação'
  | 'Transporte'
  | 'Saúde'
  | 'Educação'
  | 'Lazer'
  | 'Moradia'
  | 'Roupas'
  | 'Salário'
  | 'Freelance'
  | 'Investimentos'
  | 'Outros'

export interface Transaction {
  id: string
  user_id: string
  type: TransactionType
  amount: number
  description: string
  category: Category
  date: string
  created_at: string
}

export interface TransactionFormData {
  type: TransactionType
  amount: number
  description: string
  category: Category
  date: string
}

export interface MonthlySummary {
  totalIncome: number
  totalExpenses: number
  balance: number
}

export interface CategoryExpense {
  category: string
  amount: number
  percentage: number
}

export const INCOME_CATEGORIES: Category[] = [
  'Salário',
  'Freelance',
  'Investimentos',
  'Outros',
]

export const EXPENSE_CATEGORIES: Category[] = [
  'Alimentação',
  'Transporte',
  'Saúde',
  'Educação',
  'Lazer',
  'Moradia',
  'Roupas',
  'Outros',
]

export const ALL_CATEGORIES: Category[] = [
  'Alimentação',
  'Transporte',
  'Saúde',
  'Educação',
  'Lazer',
  'Moradia',
  'Roupas',
  'Salário',
  'Freelance',
  'Investimentos',
  'Outros',
]
