import { useState, useRef } from 'react';
import { useApp } from '@/lib/context';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Upload, Download, FileSpreadsheet, FileText, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format, parseISO, isWithinInterval } from 'date-fns';

export default function ImportExport() {
  const { transactions, categories, user, formatCurrency, importTransactions } = useApp();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [importMessage, setImportMessage] = useState('');
  const [exportFilter, setExportFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const baseCurrency = user?.baseCurrency || 'USD';

  const getFilteredTransactions = () => {
    let filtered = [...transactions];
    
    if (exportFilter === 'income') {
      filtered = filtered.filter(t => t.type === 'income');
    } else if (exportFilter === 'expense') {
      filtered = filtered.filter(t => t.type === 'expense');
    }
    
    if (dateFrom && dateTo) {
      filtered = filtered.filter(t => 
        isWithinInterval(parseISO(t.date), { start: parseISO(dateFrom), end: parseISO(dateTo) })
      );
    }
    
    return filtered;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, any>>(sheet);

      if (rows.length === 0) {
        throw new Error('File is empty');
      }

      const newTransactions = rows.map(row => {
        const type = (row.type || row.Type || '').toLowerCase();
        const categoryName = row.category || row.Category || '';
        const category = categories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());

        return {
          type: type === 'income' ? 'income' : 'expense' as 'income' | 'expense',
          amount: parseFloat(row.amount || row.Amount || 0),
          currency: row.currency || row.Currency || baseCurrency,
          categoryId: category?.id || categories[0]?.id || '',
          description: row.description || row.Description || 'Imported transaction',
          date: row.date || row.Date || format(new Date(), 'yyyy-MM-dd')
        };
      }).filter(t => t.amount > 0);

      if (newTransactions.length === 0) {
        throw new Error('No valid transactions found in file');
      }

      const count = importTransactions(newTransactions);
      setImportStatus('success');
      setImportMessage(`Successfully imported ${count} transactions`);
      toast({ title: 'Import successful', description: `${count} transactions imported` });
    } catch (err) {
      setImportStatus('error');
      setImportMessage(err instanceof Error ? err.message : 'Failed to import file');
      toast({ title: 'Import failed', variant: 'destructive' });
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const exportToExcel = () => {
    const filtered = getFilteredTransactions();
    
    const data = filtered.map(t => {
      const category = categories.find(c => c.id === t.categoryId);
      return {
        Date: t.date,
        Type: t.type,
        Category: category?.name || 'Unknown',
        Description: t.description,
        Amount: t.amount,
        Currency: t.currency,
        'Converted Amount': t.convertedAmount.toFixed(2),
        'Base Currency': baseCurrency
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
    
    XLSX.writeFile(workbook, `cashiocloud_transactions_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    toast({ title: 'Excel exported', description: `${filtered.length} transactions exported` });
  };

  const exportToPDF = () => {
    const filtered = getFilteredTransactions();
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text('CashioCLOUD Report', 14, 22);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated: ${format(new Date(), 'PPP')}`, 14, 30);
    doc.text(`Base Currency: ${baseCurrency}`, 14, 36);

    const totalIncome = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.convertedAmount, 0);
    const totalExpenses = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.convertedAmount, 0);

    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text('Summary', 14, 50);
    
    doc.setFontSize(10);
    doc.text(`Total Income: ${formatCurrency(totalIncome, baseCurrency)}`, 14, 58);
    doc.text(`Total Expenses: ${formatCurrency(totalExpenses, baseCurrency)}`, 14, 64);
    doc.text(`Net Balance: ${formatCurrency(totalIncome - totalExpenses, baseCurrency)}`, 14, 70);
    doc.text(`Transactions: ${filtered.length}`, 14, 76);

    const tableData = filtered.map(t => {
      const category = categories.find(c => c.id === t.categoryId);
      return [
        t.date,
        t.type.charAt(0).toUpperCase() + t.type.slice(1),
        category?.name || 'Unknown',
        t.description,
        formatCurrency(t.convertedAmount, baseCurrency)
      ];
    });

    autoTable(doc, {
      startY: 85,
      head: [['Date', 'Type', 'Category', 'Description', 'Amount']],
      body: tableData,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [16, 185, 129] }
    });

    doc.save(`cashiocloud_report_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    toast({ title: 'PDF exported', description: `Report with ${filtered.length} transactions generated` });
  };

  const downloadTemplate = () => {
    const template = [
      {
        date: '2024-01-15',
        type: 'expense',
        category: 'Groceries',
        description: 'Weekly shopping',
        amount: 85.50,
        currency: 'USD'
      },
      {
        date: '2024-01-01',
        type: 'income',
        category: 'Salary',
        description: 'Monthly salary',
        amount: 5000,
        currency: 'USD'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(template);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template');
    
    XLSX.writeFile(workbook, 'cashiocloud_import_template.xlsx');
    toast({ title: 'Template downloaded' });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Import & Export</h1>
          <p className="text-muted-foreground mt-1">
            Bulk import transactions or export your data
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <Upload className="w-5 h-5 text-primary" />
                Import Transactions
              </CardTitle>
              <CardDescription>
                Upload CSV or Excel files to add transactions in bulk
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  data-testid="input-file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <FileSpreadsheet className="w-6 h-6 text-primary" />
                  </div>
                  <p className="font-medium mb-1">Drop files here or click to upload</p>
                  <p className="text-sm text-muted-foreground">Supports CSV and Excel files</p>
                </label>
              </div>

              {importStatus !== 'idle' && (
                <div className={`flex items-center gap-2 p-3 rounded-lg ${importStatus === 'success' ? 'bg-income/10 text-income' : 'bg-expense/10 text-expense'}`}>
                  {importStatus === 'success' ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <AlertCircle className="w-5 h-5" />
                  )}
                  <span className="text-sm font-medium">{importMessage}</span>
                </div>
              )}

              <div className="flex items-start gap-2 p-3 rounded-lg bg-muted">
                <Info className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium text-foreground mb-1">File Format</p>
                  <p>Required columns: date, type (income/expense), category, description, amount, currency</p>
                </div>
              </div>

              <Button variant="outline" className="w-full gap-2" onClick={downloadTemplate} data-testid="button-download-template">
                <Download className="w-4 h-4" />
                Download Template
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <Download className="w-5 h-5 text-primary" />
                Export Data
              </CardTitle>
              <CardDescription>
                Download your transactions as Excel or PDF reports
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Filter by type</label>
                <Select value={exportFilter} onValueChange={setExportFilter}>
                  <SelectTrigger data-testid="select-export-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Transactions</SelectItem>
                    <SelectItem value="income">Income Only</SelectItem>
                    <SelectItem value="expense">Expenses Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">From Date</label>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    data-testid="input-export-date-from"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">To Date</label>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    data-testid="input-export-date-to"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Badge variant="secondary" className="text-sm">
                  {getFilteredTransactions().length} transactions to export
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <Button 
                  variant="outline" 
                  className="gap-2" 
                  onClick={exportToExcel}
                  disabled={transactions.length === 0}
                  data-testid="button-export-excel"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  Export Excel
                </Button>
                <Button 
                  className="gap-2" 
                  onClick={exportToPDF}
                  disabled={transactions.length === 0}
                  data-testid="button-export-pdf"
                >
                  <FileText className="w-4 h-4" />
                  Export PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">Your Categories</CardTitle>
            <CardDescription>
              Use these exact category names when importing transactions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <Badge key={cat.id} variant="secondary" className="gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                  {cat.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}