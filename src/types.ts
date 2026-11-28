export type Language = 'fr' | 'en';

export type TransactionType = 'income' | 'expense';

export type PaymentMethod = 'cash' | 'mobile_money' | 'card' | 'transfer';

export type TabView = 'dashboard' | 'history' | 'analytics' | 'settings';

export type CategoryId =
  // Income categories
  | 'salary'
  | 'freelance'
  | 'business'
  | 'gift'
  | 'other_income'
  // Expense categories (7 requested core categories)
  | 'food'
  | 'transport'
  | 'housing'
  | 'health'
  | 'education'
  | 'leisure'
  | 'other_expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // Always positive integer in FCFA
  title: string;
  category: CategoryId;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  note?: string;
  createdAt: number;
}

export interface BudgetSettings {
  language: Language;
  monthlyExpenseLimit: number; // 0 means no limit set
}

export interface CategoryConfig {
  id: CategoryId;
  type: TransactionType;
  labelFr: string;
  labelEn: string;
  color: string; // Hex color for charts
}
