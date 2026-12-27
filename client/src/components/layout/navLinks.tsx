import {
  ArrowLeftRight, BarChart3, Bot, Briefcase, Eye, FlaskConical, LayoutDashboard, PiggyBank, Settings, Sparkles, Target, Upload,
} from 'lucide-react';

export interface NavLink {
  name: string;
  path: string;
  icon: React.ReactNode;
  /** Extra words that should find this page in search. */
  keywords?: string;
}

export const navLinks: NavLink[] = [
  { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} />, keywords: 'home overview balance' },
  { name: 'Transactions', path: '/transactions', icon: <ArrowLeftRight size={18} />, keywords: 'spending income expenses history' },
  { name: 'Import Statements', path: '/import', icon: <Upload size={18} />, keywords: 'upload csv pdf excel bank' },
  { name: 'Spending Insights', path: '/insights', icon: <Sparkles size={18} />, keywords: 'categories trends recurring subscriptions' },
  { name: 'Budgets', path: '/budgets', icon: <PiggyBank size={18} />, keywords: 'limits monthly' },
  { name: 'Savings Goals', path: '/goals', icon: <Target size={18} />, keywords: 'save target' },
  { name: 'Portfolio', path: '/portfolio', icon: <Briefcase size={18} />, keywords: 'stocks crypto investments holdings' },
  { name: 'Watchlist', path: '/watchlist', icon: <Eye size={18} />, keywords: 'stocks tickers' },
  { name: 'Reports', path: '/reports', icon: <BarChart3 size={18} />, keywords: 'charts analytics' },
  { name: 'Money Lab', path: '/money-lab', icon: <FlaskConical size={18} />, keywords: 'forecast simulate' },
  { name: 'Money Copilot', path: '/money-copilot', icon: <Bot size={18} />, keywords: 'ai chat assistant ask' },
];

export const settingsLink: NavLink = { name: 'Settings', path: '/settings', icon: <Settings size={18} />, keywords: 'account password profile export delete notifications' };
