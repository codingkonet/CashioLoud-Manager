import { useState } from 'react';
import { useApp } from '@/lib/context';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { Plus, Edit2, Trash2, Tags } from 'lucide-react';
import { CATEGORY_COLORS, type Category } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function Categories() {
  const { categories, transactions, addCategory, updateCategory, deleteCategory } = useApp();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    color: CATEGORY_COLORS[0],
    icon: 'tag',
    type: 'expense' as 'income' | 'expense' | 'both'
  });

  const resetForm = () => {
    setFormData({
      name: '',
      color: CATEGORY_COLORS[0],
      icon: 'tag',
      type: 'expense'
    });
    setEditingCat(null);
  };

  const openEdit = (cat: Category) => {
    setEditingCat(cat);
    setFormData({
      name: cat.name,
      color: cat.color,
      icon: cat.icon,
      type: cat.type
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast({ title: 'Please enter a category name', variant: 'destructive' });
      return;
    }

    if (editingCat) {
      updateCategory(editingCat.id, formData);
      toast({ title: 'Category updated' });
    } else {
      addCategory(formData);
      toast({ title: 'Category created' });
    }

    setDialogOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    if (deleteId) {
      const txCount = transactions.filter(t => t.categoryId === deleteId).length;
      if (txCount > 0) {
        toast({ 
          title: 'Cannot delete category', 
          description: `This category has ${txCount} transaction(s). Remove them first.`,
          variant: 'destructive' 
        });
      } else {
        deleteCategory(deleteId);
        toast({ title: 'Category deleted' });
      }
      setDeleteId(null);
    }
  };

  const incomeCategories = categories.filter(c => c.type === 'income' || c.type === 'both');
  const expenseCategories = categories.filter(c => c.type === 'expense' || c.type === 'both');

  const getCategoryUsage = (catId: string) => {
    return transactions.filter(t => t.categoryId === catId).length;
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight">Categories</h1>
            <p className="text-muted-foreground mt-1">
              Organize your transactions with custom categories
            </p>
          </div>
          
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="button-add-category">
                <Plus className="w-4 h-4" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>{editingCat ? 'Edit Category' : 'New Category'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input
                    placeholder="e.g., Groceries"
                    value={formData.name}
                    onChange={(e) => setFormData(f => ({ ...f, name: e.target.value }))}
                    data-testid="input-category-name"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={formData.type} onValueChange={(v: 'income' | 'expense' | 'both') => setFormData(f => ({ ...f, type: v }))}>
                    <SelectTrigger data-testid="select-category-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="expense">Expense Only</SelectItem>
                      <SelectItem value="income">Income Only</SelectItem>
                      <SelectItem value="both">Both</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Color</Label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORY_COLORS.map(color => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormData(f => ({ ...f, color }))}
                        className={`w-8 h-8 rounded-lg transition-all ${formData.color === color ? 'ring-2 ring-offset-2 ring-primary scale-110' : 'hover:scale-105'}`}
                        style={{ backgroundColor: color }}
                        data-testid={`color-${color}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="button" variant="outline" className="flex-1" onClick={() => { setDialogOpen(false); resetForm(); }}>
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1" data-testid="button-save-category">
                    {editingCat ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {categories.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Tags className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-display text-lg font-semibold mb-2">No categories yet</h3>
              <p className="text-muted-foreground mb-4">Create your first category to organize transactions</p>
              <Button onClick={() => setDialogOpen(true)} data-testid="button-create-first-category">
                Create Category
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <span className="text-income">↗</span>
                  Income Categories
                </CardTitle>
                <CardDescription>{incomeCategories.length} categories</CardDescription>
              </CardHeader>
              <CardContent>
                {incomeCategories.length === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-4">No income categories</p>
                ) : (
                  <div className="space-y-2">
                    {incomeCategories.map(cat => (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-muted/50 transition-colors"
                        data-testid={`category-${cat.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{ backgroundColor: `${cat.color}20` }}
                          >
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }} />
                          </div>
                          <div>
                            <p className="font-medium">{cat.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {getCategoryUsage(cat.id)} transactions
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(cat)} data-testid={`edit-category-${cat.id}`}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(cat.id)} data-testid={`delete-category-${cat.id}`}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <span className="text-expense">↙</span>
                  Expense Categories
                </CardTitle>
                <CardDescription>{expenseCategories.length} categories</CardDescription>
              </CardHeader>
              <CardContent>
                {expenseCategories.length === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-4">No expense categories</p>
                ) : (
                  <div className="space-y-2">
                    {expenseCategories.map(cat => (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-muted/50 transition-colors"
                        data-testid={`category-${cat.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{ backgroundColor: `${cat.color}20` }}
                          >
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }} />
                          </div>
                          <div>
                            <p className="font-medium">{cat.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {getCategoryUsage(cat.id)} transactions
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(cat)} data-testid={`edit-category-${cat.id}`}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(cat.id)} data-testid={`delete-category-${cat.id}`}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the category. Make sure no transactions are using it.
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