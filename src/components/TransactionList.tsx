import React from 'react';
import { Transaction } from '../types';
import { format, parseISO } from 'date-fns';
import { Edit2, Trash2, PlusCircle } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

interface TransactionListProps {
  key?: React.Key;
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  onAddClick: () => void;
}

export function TransactionList({ transactions, onDelete, onEdit, onAddClick }: TransactionListProps) {
  const { t, formatCurrency } = useSettings();
  const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const total = totalIncome - totalExpense;

  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), 'dd MMM yyyy');
    } catch {
      return dateString;
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
      {transactions.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-slate-500 mb-4">{t('noHistory')}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedTransactions.map((transaction) => (
            <div key={transaction.id} className="flex justify-between items-start border-b border-slate-100 pb-4 last:border-0 last:pb-0">
              <div className="flex-1">
                <div className="flex items-center flex-wrap gap-x-2 gap-y-1">
                  <span className="font-bold text-slate-800 text-lg">{t(transaction.category) || transaction.category}</span>
                  <span className="text-slate-400 font-medium">=</span>
                  <span className={`font-bold text-lg ${transaction.type === 'income' ? 'text-emerald-600' : 'text-slate-800'}`}>
                    {transaction.type === 'income' ? '+' : ''}{formatCurrency(transaction.amount)}
                  </span>
                </div>
                <div className="text-sm text-slate-500 mt-1">
                  {formatDate(transaction.date)} {transaction.note ? `• ${transaction.note}` : ''}
                </div>
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                <button 
                  onClick={() => onEdit(transaction)}
                  className="flex items-center gap-1.5 text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl text-sm font-bold hover:bg-indigo-100 transition-colors"
                >
                  <Edit2 size={14} /> {t('edit')}
                </button>
                <button 
                  onClick={() => onDelete(transaction.id)}
                  className="text-slate-400 hover:text-rose-600 p-2 rounded-xl hover:bg-rose-50 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 pt-6 border-t-2 border-slate-100">
        <div className="flex justify-between items-center mb-6 px-2">
          <span className="text-xl font-bold text-slate-800">Total</span>
          <span className={`text-2xl font-bold ${total >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
            {formatCurrency(total)}
          </span>
        </div>
        
        <button 
          onClick={onAddClick}
          className="w-full py-4 bg-slate-50 text-indigo-600 rounded-2xl font-bold hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
        >
          <PlusCircle size={20} /> ••• {t('addOrCr')}
        </button>
      </div>
    </div>
  );
}
