export interface User {
  id: string;
  email: string;
  name: string;
  baseCurrency: string;
  locale: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  type: 'income' | 'expense' | 'both';
}

export interface Transaction {
  id: string;
  amount: number;
  currency: string;
  convertedAmount: number;
  type: 'income' | 'expense';
  categoryId: string;
  description: string;
  date: string;
  createdAt: string;
}

export interface ExchangeRates {
  base: string;
  rates: Record<string, number>;
  lastUpdated: string;
}

export const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'MXN', symbol: '$', name: 'Mexican Peso' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'KRW', symbol: '₩', name: 'South Korean Won' },
];

export const CATEGORY_ICONS = [
  'shopping-cart', 'utensils', 'car', 'home', 'briefcase', 'heart',
  'gift', 'plane', 'music', 'film', 'book', 'coffee', 'smartphone',
  'wifi', 'zap', 'droplet', 'thermometer', 'scissors', 'shirt',
  'dumbbell', 'stethoscope', 'graduation-cap', 'baby', 'dog', 'cat'
];

export const CATEGORY_COLORS = [
  '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899',
  '#06b6d4', '#84cc16', '#f97316', '#6366f1', '#14b8a6', '#a855f7'
];