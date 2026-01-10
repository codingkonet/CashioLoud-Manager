import { useMemo, useState } from 'react';
import { useApp } from '@/lib/context';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Plus
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, isWithinInterval, subMonths } from 'date-fns';
import { Link } from 'wouter';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';

export default function Dashboard() {
  const { user, transactions, categories, formatCurrency, loadDemoData } = useApp();
  const [selectedMonth] = useState(new Date());
  
  const monthStart = startOfMonth(selectedMonth);
  const monthEnd = endOfMonth(selectedMonth);
  
  const stats = useMemo(() => {
    const monthTransactions = transactions.filter(t => 
      isWithinInterval(new Date(t.date), { start: monthStart, end: monthEnd })
    );
    
    const income = monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.convertedAmount, 0);
    
    const expenses = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.convertedAmount, 0);
    
    const prevMonthStart = startOfMonth(subMonths(selectedMonth, 1));
    const prevMonthEnd = endOfMonth(subMonths(selectedMonth, 1));
    const prevMonthTransactions = transactions.filter(t =>
      isWithinInterval(new Date(t.date), { start: prevMonthStart, end: prevMonthEnd })
    );
    
    const prevIncome = prevMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.convertedAmount, 0);
    
    const prevExpenses = prevMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.convertedAmount, 0);
    
    return {
      income,
      expenses,
      balance: income - expenses,
      incomeChange: prevIncome ? ((income - prevIncome) / prevIncome) * 100 : 0,
      expenseChange: prevExpenses ? ((expenses - prevExpenses) / prevExpenses) * 100 : 0,
      transactionCount: monthTransactions.length
    };
  }, [transactions, monthStart, monthEnd, selectedMonth]);

  const categoryBreakdown = useMemo(() => {
    const monthTransactions = transactions.filter(t => 
      isWithinInterval(new Date(t.date), { start: monthStart, end: monthEnd }) &&
      t.type === 'expense'
    );
    
    const byCategory = monthTransactions.reduce((acc, t) => {
      acc[t.categoryId] = (acc[t.categoryId] || 0) + t.convertedAmount;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(byCategory)
      .map(([catId, amount]) => {
        const category = categories.find(c => c.id === catId);
        return {
          name: category?.name || 'Unknown',
          value: amount,
          color: category?.color || '#888'
        };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [transactions, categories, monthStart, monthEnd]);

  const monthlyData = useMemo(() => {
    const data = [];
    for (let i = 5; i >= 0; i--) {
      const month = subMonths(new Date(), i);
      const start = startOfMonth(month);
      const end = endOfMonth(month);
      
      const monthTx = transactions.filter(t =>
        isWithinInterval(new Date(t.date), { start, end })
      );
      
      const income = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + t.convertedAmount, 0);
      const expenses = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.convertedAmount, 0);
      
      data.push({
        name: format(month, 'MMM'),
        income,
        expenses
      });
    }
    return data;
  }, [transactions]);

  const recentTransactions = transactions.slice(0, 5);
  const baseCurrency = user?.baseCurrency || 'USD';

  if (transactions.length === 0) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <Sparkles className="w-10 h-10 text-primary" />
          </div>
          <h2 className="font-display text-2xl font-bold mb-2">Welcome to CashioLOUD!</h2>
          <p className="text-muted-foreground max-w-md mb-8">
            Start by adding your first transaction or load demo data to explore the features.
          </p>
          <div className="flex gap-4">
            <Link href="/transactions">
              <Button className="gap-2" data-testid="button-add-first-transaction">
                <Plus className="w-4 h-4" />
                Add Transaction
              </Button>
            </Link>
            <Button variant="outline" onClick={loadDemoData} data-testid="button-load-demo">
              Load Demo Data
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Overview for {format(selectedMonth, 'MMMM yyyy')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="card-hover">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Balance</p>
                  <p className="text-2xl font-bold font-display mt-1">
                    {formatCurrency(stats.balance, baseCurrency)}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-primary" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                {stats.transactionCount} transactions this month
              </p>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Income</p>
                  <p className="text-2xl font-bold font-display mt-1 text-income">
                    {formatCurrency(stats.income, baseCurrency)}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-income/10 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-income" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-4">
                {stats.incomeChange >= 0 ? (
                  <ArrowUpRight className="w-4 h-4 text-income" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-expense" />
                )}
                <span className={`text-sm font-medium ${stats.incomeChange >= 0 ? 'text-income' : 'text-expense'}`}>
                  {Math.abs(stats.incomeChange).toFixed(1)}%
                </span>
                <span className="text-sm text-muted-foreground">vs last month</span>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Expenses</p>
                  <p className="text-2xl font-bold font-display mt-1 text-expense">
                    {formatCurrency(stats.expenses, baseCurrency)}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-expense/10 flex items-center justify-center">
                  <TrendingDown className="w-6 h-6 text-expense" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-4">
                {stats.expenseChange <= 0 ? (
                  <ArrowDownRight className="w-4 h-4 text-income" />
                ) : (
                  <ArrowUpRight className="w-4 h-4 text-expense" />
                )}
                <span className={`text-sm font-medium ${stats.expenseChange <= 0 ? 'text-income' : 'text-expense'}`}>
                  {Math.abs(stats.expenseChange).toFixed(1)}%
                </span>
                <span className="text-sm text-muted-foreground">vs last month</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-display">Monthly Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value, baseCurrency)}
                      contentStyle={{ 
                        background: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="income" fill="hsl(var(--income))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expenses" fill="hsl(var(--expense))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-display">Expenses by Category</CardTitle>
            </CardHeader>
            <CardContent>
              {categoryBreakdown.length > 0 ? (
                <div className="flex items-center gap-8">
                  <div className="w-[180px] h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryBreakdown}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {categoryBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex-1 space-y-2">
                    {categoryBreakdown.map((cat) => (
                      <div key={cat.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                          <span className="text-sm">{cat.name}</span>
                        </div>
                        <span className="text-sm font-medium">{formatCurrency(cat.value, baseCurrency)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-[180px] flex items-center justify-center text-muted-foreground">
                  No expenses this month
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-display">Recent Transactions</CardTitle>
            <Link href="/transactions">
              <Button variant="ghost" size="sm" data-testid="link-view-all-transactions">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentTransactions.map((tx) => {
                const category = categories.find(c => c.id === tx.categoryId);
                return (
                  <div key={tx.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div className="flex items-center gap-4">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${category?.color}20` }}
                      >
                        <span className="text-lg">{tx.type === 'income' ? '↗' : '↙'}</span>
                      </div>
                      <div>
                        <p className="font-medium">{tx.description}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="secondary" className="text-xs">
                            {category?.name}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(tx.date), 'MMM d, yyyy')}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className={`font-semibold font-mono ${tx.type === 'income' ? 'text-income' : 'text-expense'}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.convertedAmount, baseCurrency)}
                    </p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}