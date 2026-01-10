import { useState, useMemo } from 'react';
import { useApp } from '@/lib/context';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Search, Filter, Edit2, Trash2, X } from 'lucide-react';
import { format, parseISO, isWithinInterval } from 'date-fns';
import { CURRENCIES, type Transaction } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function Transactions() {
  const { 
    transactions, 
    categories, 
    user, 
    formatCurrency, 
    addTransaction, 
    updateTransaction, 
    deleteTransaction 
  } = useApp();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    type: 'expense' as 'income' | 'expense',
    amount: '',
    currency: user?.baseCurrency || 'USD',
    categoryId: '',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd')
  });

  const [filters, setFilters] = useState({
    search: '',
    type: 'all',
    category: 'all',
    currency: 'all',
    dateFrom: '',
    dateTo: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      if (filters.search && !tx.description.toLowerCase().includes(filters.search.toLowerCase())) {
        return false;
      }
      if (filters.type !== 'all' && tx.type !== filters.type) return false;
      if (filters.category !== 'all' && tx.categoryId !== filters.category) return false;
      if (filters.currency !== 'all' && tx.currency !== filters.currency) return false;
      if (filters.dateFrom && filters.dateTo) {
        const txDate = parseISO(tx.date);
        if (!isWithinInterval(txDate, { start: parseISO(filters.dateFrom), end: parseISO(filters.dateTo) })) {
          return false;
        }
      }
      return true;
    });
  }, [transactions, filters]);

  const resetForm = () => {
    setFormData({
      type: 'expense',
      amount: '',
      currency: user?.baseCurrency || 'USD',
      categoryId: '',
      description: '',
      date: format(new Date(), 'yyyy-MM-dd')
    });
    setEditingTx(null);
  };

  const openEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setFormData({
      type: tx.type,
      amount: tx.amount.toString(),
      currency: tx.currency,
      categoryId: tx.categoryId,
      description: tx.description,
      date: tx.date
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.amount || !formData.categoryId || !formData.description) {
      toast({ title: 'Please fill all fields', variant: 'destructive' });
      return;
    }

    const data = {
      type: formData.type,
      amount: parseFloat(formData.amount),
      currency: formData.currency,
      categoryId: formData.categoryId,
      description: formData.description,
      date: formData.date
    };

    if (editingTx) {
      updateTransaction(editingTx.id, data);
      toast({ title: 'Transaction updated' });
    } else {
      addTransaction(data);
      toast({ title: 'Transaction added' });
    }

    setDialogOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteTransaction(deleteId);
      toast({ title: 'Transaction deleted' });
      setDeleteId(null);
    }
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      type: 'all',
      category: 'all',
      currency: 'all',
      dateFrom: '',
      dateTo: ''
    });
  };

  const hasActiveFilters = filters.type !== 'all' || filters.category !== 'all' || 
    filters.currency !== 'all' || filters.dateFrom || filters.dateTo;

  const relevantCategories = categories.filter(c => 
    c.type === 'both' || c.type === formData.type
  );

  const baseCurrency = user?.baseCurrency || 'USD';

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight">Transactions</h1>
            <p className="text-muted-foreground mt-1">
              {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
            </p>
          </div>
          
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="button-add-transaction">
                <Plus className="w-4 h-4" />
                Add Transaction
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>{editingTx ? 'Edit Transaction' : 'New Transaction'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant={formData.type === 'expense' ? 'default' : 'outline'}
                    onClick={() => setFormData(f => ({ ...f, type: 'expense', categoryId: '' }))}
                    className={formData.type === 'expense' ? 'bg-expense hover:bg-expense/90' : ''}
                    data-testid="button-type-expense"
                  >
                    Expense
                  </Button>
                  <Button
                    type="button"
                    variant={formData.type === 'income' ? 'default' : 'outline'}
                    onClick={() => setFormData(f => ({ ...f, type: 'income', categoryId: '' }))}
                    className={formData.type === 'income' ? 'bg-income hover:bg-income/90' : ''}
                    data-testid="button-type-income"
                  >
                    Income
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Amount</Label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={(e) => setFormData(f => ({ ...f, amount: e.target.value }))}
                      data-testid="input-amount"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select value={formData.currency} onValueChange={(v) => setFormData(f => ({ ...f, currency: v }))}>
                      <SelectTrigger data-testid="select-currency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map(c => (
                          <SelectItem key={c.code} value={c.code}>{c.code} - {c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={formData.categoryId} onValueChange={(v) => setFormData(f => ({ ...f, categoryId: v }))}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {relevantCategories.map(c => (
                        <SelectItem key={c.id} value={c.id}>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                            {c.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input
                    placeholder="What was this for?"
                    value={formData.description}
                    onChange={(e) => setFormData(f => ({ ...f, description: e.target.value }))}
                    data-testid="input-description"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData(f => ({ ...f, date: e.target.value }))}
                    data-testid="input-date"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="button" variant="outline" className="flex-1" onClick={() => { setDialogOpen(false); resetForm(); }}>
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1" data-testid="button-save-transaction">
                    {editingTx ? 'Update' : 'Add'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search transactions..."
                  value={filters.search}
                  onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
              <Button 
                variant={showFilters ? 'secondary' : 'outline'} 
                onClick={() => setShowFilters(!showFilters)}
                className="gap-2"
                data-testid="button-toggle-filters"
              >
                <Filter className="w-4 h-4" />
                Filters
                {hasActiveFilters && <Badge variant="secondary" className="ml-1">Active</Badge>}
              </Button>
            </div>

            {showFilters && (
              <div className="pt-4 border-t border-border mt-4 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select value={filters.type} onValueChange={(v) => setFilters(f => ({ ...f, type: v }))}>
                      <SelectTrigger data-testid="filter-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="income">Income</SelectItem>
                        <SelectItem value="expense">Expense</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={filters.category} onValueChange={(v) => setFilters(f => ({ ...f, category: v }))}>
                      <SelectTrigger data-testid="filter-category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map(c => (
                          <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select value={filters.currency} onValueChange={(v) => setFilters(f => ({ ...f, currency: v }))}>
                      <SelectTrigger data-testid="filter-currency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Currencies</SelectItem>
                        {CURRENCIES.map(c => (
                          <SelectItem key={c.code} value={c.code}>{c.code}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Date Range</Label>
                    <div className="flex gap-2">
                      <Input
                        type="date"
                        value={filters.dateFrom}
                        onChange={(e) => setFilters(f => ({ ...f, dateFrom: e.target.value }))}
                        className="text-xs"
                        data-testid="filter-date-from"
                      />
                      <Input
                        type="date"
                        value={filters.dateTo}
                        onChange={(e) => setFilters(f => ({ ...f, dateTo: e.target.value }))}
                        className="text-xs"
                        data-testid="filter-date-to"
                      />
                    </div>
                  </div>
                </div>
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-2">
                    <X className="w-4 h-4" />
                    Clear filters
                  </Button>
                )}
              </div>
            )}
          </CardHeader>
          <CardContent>
            {filteredTransactions.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-muted-foreground">
                  {transactions.length === 0 
                    ? 'No transactions yet. Add your first one!' 
                    : 'No transactions match your filters.'}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredTransactions.map((tx) => {
                  const category = categories.find(c => c.id === tx.categoryId);
                  return (
                    <div 
                      key={tx.id} 
                      className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-muted/50 transition-colors"
                      data-testid={`transaction-${tx.id}`}
                    >
                      <div className="flex items-center gap-4">
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${category?.color}20` }}
                        >
                          <span className="text-lg">{tx.type === 'income' ? '↗' : '↙'}</span>
                        </div>
                        <div>
                          <p className="font-medium">{tx.description}</p>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <Badge variant="secondary" className="text-xs">
                              {category?.name}
                            </Badge>
                            {tx.currency !== baseCurrency && (
                              <Badge variant="outline" className="text-xs">
                                {tx.currency}
                              </Badge>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(tx.date), 'MMM d, yyyy')}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className={`font-semibold font-mono ${tx.type === 'income' ? 'text-income' : 'text-expense'}`}>
                            {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, tx.currency)}
                          </p>
                          {tx.currency !== baseCurrency && (
                            <p className="text-xs text-muted-foreground">
                              ≈ {formatCurrency(tx.convertedAmount, baseCurrency)}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(tx)} data-testid={`edit-${tx.id}`}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(tx.id)} data-testid={`delete-${tx.id}`}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The transaction will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}