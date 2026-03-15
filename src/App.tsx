import React, { useState, useEffect } from 'react';
import { useTransactions } from './hooks/useTransactions';
import { Dashboard } from './components/Dashboard';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { Settings } from './components/Settings';
import { AdBanner } from './components/AdBanner';
import { SettingsProvider, useSettings } from './contexts/SettingsContext';
import { LayoutDashboard, PlusCircle, List, Wallet, CheckCircle2, Settings as SettingsIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Transaction } from './types';

type Tab = 'dashboard' | 'add' | 'history' | 'settings';

function MainApp() {
  const { transactions, addTransaction, deleteTransaction, setTransactions } = useTransactions();
  const { t } = useSettings();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 3000);
  };

  const handleSaveTransaction = (transactionData: Omit<Transaction, 'id'>) => {
    if (editingTransaction) {
      const updatedTransactions = transactions.map(t => 
        t.id === editingTransaction.id ? { ...transactionData, id: editingTransaction.id } : t
      );
      setTransactions(updatedTransactions);
      setEditingTransaction(null);
      setActiveTab('history');
      showToast(t('successEdit'));
    } else {
      addTransaction(transactionData);
      showToast(t('successAdd'));
    }
  };

  const handleDeleteTransaction = (id: string) => {
    deleteTransaction(id);
    showToast(t('successDelete'));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <AdBanner />
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-sm shadow-indigo-200">
              <Wallet className="text-white" size={22} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">{t('myMoney')}</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-32">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
              <Dashboard transactions={transactions} />
            </motion.div>
          )}
          {activeTab === 'add' && (
            <motion.div key="add" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
              <TransactionForm 
                initialData={editingTransaction}
                onSubmit={handleSaveTransaction} 
                onCancel={() => {
                  setEditingTransaction(null);
                  setActiveTab('dashboard');
                }} 
              />
            </motion.div>
          )}
          {activeTab === 'history' && (
            <motion.div key="history" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
              <TransactionList 
                transactions={transactions} 
                onDelete={handleDeleteTransaction}
                onEdit={(tx) => {
                  setEditingTransaction(tx);
                  setActiveTab('add');
                }}
                onAddClick={() => {
                  setEditingTransaction(null);
                  setActiveTab('add');
                }}
              />
            </motion.div>
          )}
          {activeTab === 'settings' && (
            <motion.div key="settings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
              <Settings />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast.visible && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-slate-800 text-white px-4 py-3 rounded-2xl shadow-xl shadow-slate-900/20"
          >
            <CheckCircle2 size={18} className="text-emerald-400" />
            <span className="text-sm font-bold">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full bg-white/90 backdrop-blur-md border-t border-slate-200 shadow-[0_-8px_30px_-15px_rgba(0,0,0,0.1)] z-40 pb-safe">
        <div className="max-w-md mx-auto px-6 h-20 flex items-center justify-between">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center gap-1.5 p-2 transition-all duration-300 ${
              activeTab === 'dashboard' ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <LayoutDashboard size={24} strokeWidth={activeTab === 'dashboard' ? 2.5 : 2} />
            <span className="text-[10px] font-bold uppercase tracking-widest">{t('dashboard')}</span>
          </button>
          
          <button
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center gap-1.5 p-2 transition-all duration-300 ${
              activeTab === 'history' ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <List size={24} strokeWidth={activeTab === 'history' ? 2.5 : 2} />
            <span className="text-[10px] font-bold uppercase tracking-widest">{t('history')}</span>
          </button>

          <div className="relative -top-6">
            <button
              onClick={() => {
                setEditingTransaction(null);
                setActiveTab('add');
              }}
              className={`w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 ${
                activeTab === 'add' 
                  ? 'bg-indigo-700 text-white shadow-indigo-600/30 rotate-45' 
                  : 'bg-indigo-600 text-white shadow-indigo-600/30'
              }`}
            >
              <PlusCircle size={32} strokeWidth={2} className={activeTab === 'add' ? '-rotate-45 transition-transform duration-300' : 'transition-transform duration-300'} />
            </button>
          </div>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center gap-1.5 p-2 transition-all duration-300 ${
              activeTab === 'settings' ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <SettingsIcon size={24} strokeWidth={activeTab === 'settings' ? 2.5 : 2} />
            <span className="text-[10px] font-bold uppercase tracking-widest">{t('settings')}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <MainApp />
    </SettingsProvider>
  );
}
