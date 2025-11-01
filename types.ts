export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export type Category = string;

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  date: string;
  note: string;
  type: TransactionType;
  accountId: string; // Link to Account
}

export interface Budget {
  id: string;
  category: Category;
  limit: number;
}

export type Screen = 'dashboard' | 'transactions' | 'reports' | 'budgets' | 'accounts' | 'settings';

export interface CategoryItem {
  name: Category;
  icon: import('./components/Icon').IconName;
  type: 'expense' | 'income' | 'both';
  color: string;
}

export type TransactionModalMode = 'add' | 'edit';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'warning' | 'danger' | 'info';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  color: string;
  icon: string;
}

export interface RecurringTransaction {
  id: string;
  transaction: Omit<Transaction, 'id' | 'date'>;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate?: string;
  lastCreated?: string;
  isActive: boolean;
}

export type Currency = 'VND' | 'USD' | 'EUR';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  timestamp: string;
  read: boolean;
}

export type AccountType = 'CASH' | 'BANK' | 'CREDIT_CARD' | 'E_WALLET' | 'SAVINGS';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  color: string;
  icon: string;
  description?: string;
}

export interface AdminConfig {
  passwordHash: string;
  securityQuestion: string;
  securityAnswer: string;
}

export const SECURITY_QUESTIONS = [
  'Tên thú cưng của bạn?',
  'Tên trường cấp 3 của bạn?',
  'Món ăn yêu thích của bạn?',
  'Thành phố bạn sinh ra?',
  'Tên người bạn thân nhất?',
  'Sở thích của bạn?'
];