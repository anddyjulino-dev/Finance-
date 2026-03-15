export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string; // This will now store the category ID instead of the label
  date: string; // ISO string
  note: string;
}

export interface Category {
  id: string;
  icon: string;
  color: string;
}

export const EXPENSE_CATEGORIES: Category[] = [
  { id: 'food', icon: 'Utensils', color: 'bg-orange-100 text-orange-600' },
  { id: 'transport', icon: 'Car', color: 'bg-blue-100 text-blue-600' },
  { id: 'health', icon: 'HeartPulse', color: 'bg-rose-100 text-rose-600' },
  { id: 'entertainment', icon: 'Gamepad2', color: 'bg-purple-100 text-purple-600' },
  { id: 'bills', icon: 'Receipt', color: 'bg-yellow-100 text-yellow-600' },
  { id: 'rent', icon: 'Home', color: 'bg-indigo-100 text-indigo-600' },
  { id: 'shopping', icon: 'ShoppingBag', color: 'bg-pink-100 text-pink-600' },
  { id: 'other', icon: 'MoreHorizontal', color: 'bg-slate-100 text-slate-600' }
];

export const INCOME_CATEGORIES: Category[] = [
  { id: 'salary', icon: 'Briefcase', color: 'bg-emerald-100 text-emerald-600' },
  { id: 'business', icon: 'TrendingUp', color: 'bg-teal-100 text-teal-600' },
  { id: 'gift', icon: 'Gift', color: 'bg-amber-100 text-amber-600' },
  { id: 'other', icon: 'MoreHorizontal', color: 'bg-slate-100 text-slate-600' }
];

// Helper to get category details by id
export const getCategoryDetails = (categoryId: string, type: TransactionType) => {
  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  return categories.find(c => c.id === categoryId) || categories.find(c => c.id === 'other') || categories[categories.length - 1];
};

