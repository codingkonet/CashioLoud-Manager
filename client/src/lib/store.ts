import { useState, useEffect, useCallback } from 'react';
import type { User, Category, Transaction, ExchangeRates } from './types';
import { v4 as uuidv4 } from 'uuid';

const MOCK_EXCHANGE_RATES: ExchangeRates = {
  base: 'USD',
  rates: {
    USD: 1, EUR: 0.92, GBP: 0.79, JPY: 149.50, CAD: 1.36,
    AUD: 1.53, CHF: 0.88, CNY: 7.24, INR: 83.12, MXN: 17.15,
    BRL: 4.97, KRW: 1320.50
  },
  lastUpdated: new Date().toISOString()
};

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Salary', color: '#10b981', icon: 'briefcase', type: 'income' },
  { id: '2', name: 'Freelance', color: '#3b82f6', icon: 'laptop', type: 'income' },
  { id: '3', name: 'Investments', color: '#8b5cf6', icon: 'trending-up', type: 'income' },
  { id: '4', name: 'Groceries', color: '#f59e0b', icon: 'shopping-cart', type: 'expense' },
  { id: '5', name: 'Dining', color: '#ef4444', icon: 'utensils', type: 'expense' },
  { id: '6', name: 'Transport', color: '#06b6d4', icon: 'car', type: 'expense' },
  { id: '7', name: 'Entertainment', color: '#ec4899', icon: 'film', type: 'expense' },
  { id: '8', name: 'Shopping', color: '#84cc16', icon: 'shopping-bag', type: 'expense' },
  { id: '9', name: 'Bills', color: '#6366f1', icon: 'zap', type: 'expense' },
  { id: '10', name: 'Health', color: '#14b8a6', icon: 'heart', type: 'expense' },
];

const generateDemoTransactions = (): Transaction[] => {
  const now = new Date();
  const transactions: Transaction[] = [];
  
  const incomeItems = [
    { desc: 'Monthly Salary', catId: '1', amount: 5000 },
    { desc: 'Freelance Project', catId: '2', amount: 1200 },
    { desc: 'Stock Dividends', catId: '3', amount: 350 },
  ];
  
  const expenseItems = [
    { desc: 'Weekly Groceries', catId: '4', amounts: [85, 92, 78, 105] },
    { desc: 'Restaurant Dinner', catId: '5', amounts: [45, 62, 38] },
    { desc: 'Gas Station', catId: '6', amounts: [55, 48, 60] },
    { desc: 'Netflix Subscription', catId: '7', amounts: [15.99] },
    { desc: 'Amazon Purchase', catId: '8', amounts: [79, 125, 42] },
    { desc: 'Electric Bill', catId: '9', amounts: [120] },
    { desc: 'Gym Membership', catId: '10', amounts: [49.99] },
  ];

  for (let m = 0; m < 3; m++) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - m, 15);
    
    incomeItems.forEach((item) => {
      transactions.push({
        id: uuidv4(),
        amount: item.amount,
        currency: 'USD',
        convertedAmount: item.amount,
        type: 'income',
        categoryId: item.catId,
        description: item.desc,
        date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 1).toISOString().split('T')[0],
        createdAt: new Date().toISOString()
      });
    });
    
    expenseItems.forEach((item) => {
      item.amounts.forEach((amt, idx) => {
        const day = Math.min(5 + idx * 7, 28);
        transactions.push({
          id: uuidv4(),
          amount: amt,
          currency: 'USD',
          convertedAmount: amt,
          type: 'expense',
          categoryId: item.catId,
          description: item.desc,
          date: new Date(monthDate.getFullYear(), monthDate.getMonth(), day).toISOString().split('T')[0],
          createdAt: new Date().toISOString()
        });
      });
    });
  }
  
  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

const STORAGE_KEYS = {
  user: 'cashiocloud_user',
  categories: 'cashiocloud_categories',
  transactions: 'cashiocloud_transactions',
  rates: 'cashiocloud_rates',
};

export function useAppStore() {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.user);
    return stored ? JSON.parse(stored) : null;
  });
  
  const [categories, setCategories] = useState<Category[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.categories);
    return stored ? JSON.parse(stored) : DEFAULT_CATEGORIES;
  });
  
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.transactions);
    return stored ? JSON.parse(stored) : [];
  });
  
  const [exchangeRates] = useState<ExchangeRates>(MOCK_EXCHANGE_RATES);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.user);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  }, [transactions]);

  const login = useCallback((email: string, _password: string) => {
    const newUser: User = {
      id: uuidv4(),
      email,
      name: email.split('@')[0],
      baseCurrency: 'USD',
      locale: 'en-US'
    };
    setUser(newUser);
    return true;
  }, []);

  const register = useCallback((email: string, password: string, name: string) => {
    const newUser: User = {
      id: uuidv4(),
      email,
      name,
      baseCurrency: 'USD',
      locale: 'en-US'
    };
    setUser(newUser);
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...updates } : null);
  }, []);

  const loadDemoData = useCallback(() => {
    const demoTransactions = generateDemoTransactions();
    setTransactions(demoTransactions);
    setCategories(DEFAULT_CATEGORIES);
  }, []);

  const addTransaction = useCallback((data: Omit<Transaction, 'id' | 'createdAt' | 'convertedAmount'>) => {
    const rate = exchangeRates.rates[data.currency] || 1;
    const baseRate = exchangeRates.rates[user?.baseCurrency || 'USD'] || 1;
    const convertedAmount = (data.amount / rate) * baseRate;
    
    const newTransaction: Transaction = {
      ...data,
      id: uuidv4(),
      convertedAmount,
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [newTransaction, ...prev]);
    return newTransaction;
  }, [exchangeRates, user?.baseCurrency]);

  const updateTransaction = useCallback((id: string, data: Partial<Transaction>) => {
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        const updated = { ...t, ...data };
        if (data.amount || data.currency) {
          const rate = exchangeRates.rates[updated.currency] || 1;
          const baseRate = exchangeRates.rates[user?.baseCurrency || 'USD'] || 1;
          updated.convertedAmount = (updated.amount / rate) * baseRate;
        }
        return updated;
      }
      return t;
    }));
  }, [exchangeRates, user?.baseCurrency]);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);

  const addCategory = useCallback((data: Omit<Category, 'id'>) => {
    const newCategory: Category = { ...data, id: uuidv4() };
    setCategories(prev => [...prev, newCategory]);
    return newCategory;
  }, []);

  const updateCategory = useCallback((id: string, data: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  }, []);

  const importTransactions = useCallback((newTransactions: Omit<Transaction, 'id' | 'createdAt' | 'convertedAmount'>[]) => {
    const imported = newTransactions.map(data => {
      const rate = exchangeRates.rates[data.currency] || 1;
      const baseRate = exchangeRates.rates[user?.baseCurrency || 'USD'] || 1;
      return {
        ...data,
        id: uuidv4(),
        convertedAmount: (data.amount / rate) * baseRate,
        createdAt: new Date().toISOString()
      };
    });
    setTransactions(prev => [...imported, ...prev]);
    return imported.length;
  }, [exchangeRates, user?.baseCurrency]);

  const convertAmount = useCallback((amount: number, fromCurrency: string, toCurrency: string) => {
    const fromRate = exchangeRates.rates[fromCurrency] || 1;
    const toRate = exchangeRates.rates[toCurrency] || 1;
    return (amount / fromRate) * toRate;
  }, [exchangeRates]);

  const formatCurrency = useCallback((amount: number, currency: string) => {
    return new Intl.NumberFormat(user?.locale || 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }, [user?.locale]);

  return {
    user,
    categories,
    transactions,
    exchangeRates,
    login,
    register,
    logout,
    updateUser,
    loadDemoData,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCategory,
    updateCategory,
    deleteCategory,
    importTransactions,
    convertAmount,
    formatCurrency
  };
}

export type AppStore = ReturnType<typeof useAppStore>;