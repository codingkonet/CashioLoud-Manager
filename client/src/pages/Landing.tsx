import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { 
  Wallet, 
  ArrowRight, 
  TrendingUp, 
  Globe, 
  Shield, 
  BarChart3,
  Upload,
  Download,
  Check
} from 'lucide-react';

const features = [
  {
    icon: TrendingUp,
    title: 'Track Every Transaction',
    description: 'Log income and expenses with detailed categories, descriptions, and dates.'
  },
  {
    icon: Globe,
    title: 'Multi-Currency Support',
    description: 'Manage finances in any currency with automatic exchange rate conversion.'
  },
  {
    icon: BarChart3,
    title: 'Visual Insights',
    description: 'Beautiful charts and dashboards to understand your spending patterns.'
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    description: 'Your financial data stays private and secure with encrypted sessions.'
  },
  {
    icon: Upload,
    title: 'Easy Import',
    description: 'Import transactions from CSV or Excel files with smart field mapping.'
  },
  {
    icon: Download,
    title: 'Export Reports',
    description: 'Generate professional PDF reports and Excel exports anytime.'
  }
];

const pricingFeatures = [
  'Unlimited transactions',
  'Multi-currency support',
  'Custom categories',
  'Import CSV & Excel',
  'Export to PDF & Excel',
  'Dashboard analytics',
  'Monthly summaries',
  'Category breakdown'
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                <Wallet className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display text-xl font-bold tracking-tight">CashioCLOUD</span>
            </Link>
            
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" data-testid="nav-login">Log in</Button>
              </Link>
              <Link href="/register">
                <Button data-testid="nav-register">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-chart-2/5" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight animate-fade-in">
              Take Control of Your
              <span className="gradient-text"> Finances</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-fade-in-delay-1">
              CashioCLOUD helps you track expenses, manage multiple currencies, and gain insights into your spending habits with beautiful visualizations.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-delay-2">
              <Link href="/register">
                <Button size="lg" className="gap-2 text-base px-8" data-testid="hero-cta">
                  Start Free Today
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="text-base px-8" data-testid="hero-login">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-20 animate-fade-in-delay-3">
            <div className="relative mx-auto max-w-5xl">
              <div className="rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
                <div className="bg-muted/50 px-4 py-3 border-b border-border flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <span className="text-sm text-muted-foreground ml-2">Dashboard Preview</span>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 p-5 border border-primary/20">
                    <div className="text-sm text-muted-foreground">Total Balance</div>
                    <div className="text-2xl font-bold font-display mt-1">$12,450.00</div>
                    <div className="text-sm text-income mt-2">+$2,340 this month</div>
                  </div>
                  <div className="rounded-xl bg-card border border-border p-5">
                    <div className="text-sm text-muted-foreground">Income</div>
                    <div className="text-2xl font-bold font-display mt-1 text-income">$6,550.00</div>
                    <div className="text-sm text-muted-foreground mt-2">3 transactions</div>
                  </div>
                  <div className="rounded-xl bg-card border border-border p-5">
                    <div className="text-sm text-muted-foreground">Expenses</div>
                    <div className="text-2xl font-bold font-display mt-1 text-expense">$4,210.00</div>
                    <div className="text-sm text-muted-foreground mt-2">24 transactions</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">Everything You Need</h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful features to help you take control of your financial life
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div 
                key={feature.title}
                className="group rounded-2xl bg-card border border-border p-6 card-hover"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">Simple Pricing</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Free forever. No credit card required.
            </p>
          </div>
          
          <div className="max-w-md mx-auto">
            <div className="rounded-2xl bg-card border-2 border-primary p-8 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <span className="bg-primary text-primary-foreground text-sm font-medium px-4 py-1 rounded-full">
                  Free Forever
                </span>
              </div>
              
              <div className="text-center mb-8">
                <div className="font-display text-5xl font-bold">$0</div>
                <div className="text-muted-foreground mt-2">per month</div>
              </div>
              
              <ul className="space-y-3 mb-8">
                {pricingFeatures.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                      <Check className="w-3 h-3 text-primary" />
                    </div>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Link href="/register">
                <Button className="w-full" size="lg" data-testid="pricing-cta">
                  Get Started Free
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-card py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Wallet className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-display font-bold">CashioCLOUD</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} CashioCLOUD. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}