import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../types';
import { format } from 'date-fns';
import { Utensils, Car, HeartPulse, Gamepad2, Receipt, Home, ShoppingBag, MoreHorizontal, Briefcase, TrendingUp, Gift } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

const IconMap: Record<string, any> = {
  Utensils, Car, HeartPulse, Gamepad2, Receipt, Home, ShoppingBag, MoreHorizontal, Briefcase, TrendingUp, Gift
};

interface TransactionFormProps {
  key?: React.Key;
  initialData?: Transaction | null;
  onSubmit: (transaction: Omit<Transaction, 'id'>) => void;
  onCancel: () => void;
}

export function TransactionForm({ initialData, onSubmit, onCancel }: TransactionFormProps) {
  const { t } = useSettings();
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [date, setDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setAmount(String(initialData.amount));
      setCategory(initialData.category);
      setDate(initialData.date);
      setNote(initialData.note || '');
    } else {
      setType('expense');
      setAmount('');
      setCategory(EXPENSE_CATEGORIES[0].id);
      setDate(format(new Date(), 'yyyy-MM-dd'));
      setNote('');
    }
  }, [initialData]);

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    onSubmit({
      type,
      amount: Number(amount),
      category,
      date,
      note,
    });

    if (!initialData) {
      // Clear fields to allow adding another transaction easily
      setAmount('');
      setNote('');
    }
  };

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    setCategory(newType === 'expense' ? EXPENSE_CATEGORIES[0].id : INCOME_CATEGORIES[0].id);
  };

  const renderIcon = (iconName: string) => {
    const IconComponent = IconMap[iconName];
    return IconComponent ? <IconComponent size={18} /> : null;
  };

  return (
    <div className="bg-white p-5 sm:p-8 rounded-3xl shadow-sm border border-slate-100 max-w-lg mx-auto">
      <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">
        {initialData ? t('editTransaction') : t('addTransaction')}
      </h2>
      
      <div className="flex gap-2 mb-8 p-1 bg-slate-100 rounded-xl">
        <button
          type="button"
          onClick={() => handleTypeChange('expense')}
          className={`flex-1 py-3 px-4 rounded-lg text-sm font-bold transition-all ${
            type === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          {t('expense')}
        </button>
        <button
          type="button"
          onClick={() => handleTypeChange('income')}
          className={`flex-1 py-3 px-4 rounded-lg text-sm font-bold transition-all ${
            type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          {t('income')}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="text-center">
          <label className="block text-sm font-bold text-slate-500 mb-2">{t('amount')}</label>
          <input
            type="number"
            required
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white outline-none transition-all text-3xl font-bold text-center text-slate-800"
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-500 mb-2">{t('category')}</label>
          <div className="grid grid-cols-2 gap-2">
            {categories.map(cat => (
              <div 
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`cursor-pointer flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                  category === cat.id 
                    ? 'border-indigo-500 bg-indigo-50/50' 
                    : 'border-transparent bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${cat.color}`}>
                  {renderIcon(cat.icon)}
                </div>
                <span className={`text-sm font-bold ${category === cat.id ? 'text-indigo-900' : 'text-slate-700'}`}>
                  {t(cat.id)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-slate-500 mb-2">{t('date')}</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none font-medium text-slate-700"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-500 mb-2">{t('note')}</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none font-medium text-slate-700"
              placeholder="..."
            />
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-4 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors font-bold"
          >
            {t('cancel')}
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-4 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-bold shadow-md shadow-indigo-200"
          >
            {initialData ? t('update') : t('save')}
          </button>
        </div>
      </form>
    </div>
  );
}
