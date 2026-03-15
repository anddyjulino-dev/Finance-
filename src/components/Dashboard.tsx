import React, { useMemo } from 'react';
import { Transaction, getCategoryDetails } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from 'recharts';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval, subMonths, subDays, isSameDay, isSameMonth } from 'date-fns';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Minus, BarChart3 } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

interface DashboardProps {
  key?: React.Key;
  transactions: Transaction[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#f43f5e', '#64748b'];
const FR_DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const FR_MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

export function Dashboard({ transactions }: DashboardProps) {
  const { t, formatCurrency } = useSettings();
  const now = new Date();
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);
  
  const prevMonthStart = startOfMonth(subMonths(now, 1));
  const prevMonthEnd = endOfMonth(subMonths(now, 1));

  const currentMonthTransactions = useMemo(() => {
    return transactions.filter(t => {
      try {
        const date = parseISO(t.date);
        return isWithinInterval(date, { start: currentMonthStart, end: currentMonthEnd });
      } catch { return false; }
    });
  }, [transactions, currentMonthStart, currentMonthEnd]);

  const prevMonthTransactions = useMemo(() => {
    return transactions.filter(t => {
      try {
        const date = parseISO(t.date);
        return isWithinInterval(date, { start: prevMonthStart, end: prevMonthEnd });
      } catch { return false; }
    });
  }, [transactions, prevMonthStart, prevMonthEnd]);

  const calculateTotals = (txs: Transaction[]) => {
    return txs.reduce(
      (acc, curr) => {
        if (curr.type === 'income') {
          acc.income += curr.amount;
          acc.balance += curr.amount;
        } else {
          acc.expense += curr.amount;
          acc.balance -= curr.amount;
        }
        return acc;
      },
      { income: 0, expense: 0, balance: 0 }
    );
  };

  const currentTotals = useMemo(() => calculateTotals(currentMonthTransactions), [currentMonthTransactions]);
  const prevTotals = useMemo(() => calculateTotals(prevMonthTransactions), [prevMonthTransactions]);

  // 1. Bar Chart Data: Last 7 days
  const barChartData = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = subDays(now, 6 - i);
      const dayTxs = transactions.filter(t => {
        try { return isSameDay(parseISO(t.date), d); } catch { return false; }
      });
      const miditra = dayTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const mivoaka = dayTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      return {
        name: FR_DAYS[d.getDay()],
        [t('income')]: miditra,
        [t('expense')]: mivoaka
      };
    });
  }, [transactions, now, t]);

  // 2. Pie Chart Data: Expenses by Category (Current Month)
  const expensesByCategory = useMemo(() => {
    const expenses = currentMonthTransactions.filter(t => t.type === 'expense');
    const grouped = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([name, value]) => ({ 
        name: t(name) || name, 
        value: value as number,
        originalName: name
      }))
      .sort((a, b) => b.value - a.value);
  }, [currentMonthTransactions, t]);

  // 3. Line Chart Data: Profit (Last 6 months)
  const lineChartData = useMemo(() => {
    return Array.from({ length: 6 }).map((_, i) => {
      const m = subMonths(now, 5 - i);
      const monthTxs = transactions.filter(t => {
        try { return isSameMonth(parseISO(t.date), m); } catch { return false; }
      });
      const miditra = monthTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const mivoaka = monthTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      return {
        name: FR_MONTHS[m.getMonth()],
        [t('balance')]: miditra - mivoaka
      };
    });
  }, [transactions, now, t]);

  const renderTrend = (current: number, prev: number, invertColors = false) => {
    if (prev === 0) return null;
    const percentChange = ((current - prev) / prev) * 100;
    const isPositive = percentChange > 0;
    const isZero = percentChange === 0;
    
    let colorClass = 'text-slate-500 bg-slate-100';
    let Icon = Minus;
    
    if (!isZero) {
      if ((isPositive && !invertColors) || (!isPositive && invertColors)) {
        colorClass = 'text-emerald-700 bg-emerald-100';
        Icon = isPositive ? TrendingUp : TrendingDown;
      } else {
        colorClass = 'text-rose-700 bg-rose-100';
        Icon = isPositive ? TrendingUp : TrendingDown;
      }
    }

    return (
      <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${colorClass}`}>
        <Icon size={12} />
        <span>{Math.abs(percentChange).toFixed(1)}%</span>
      </div>
    );
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.4, ease: 'easeOut' }
    })
  };

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.05) return null;

    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight="bold">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <motion.div custom={2} initial="hidden" animate="visible" variants={cardVariants} className="col-span-2 md:col-span-1 bg-indigo-600 p-6 rounded-3xl shadow-md relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-sm font-bold text-indigo-100 uppercase tracking-wider">{t('balance')}</h3>
            </div>
            <p className="text-4xl font-bold text-white tracking-tight">
              {formatCurrency(currentTotals.balance)}
            </p>
          </div>
        </motion.div>

        <motion.div custom={0} initial="hidden" animate="visible" variants={cardVariants} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-full blur-2xl -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t('income')}</h3>
            <p className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">{formatCurrency(currentTotals.income)}</p>
          </div>
        </motion.div>
        
        <motion.div custom={1} initial="hidden" animate="visible" variants={cardVariants} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-full blur-2xl -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{t('expense')}</h3>
            <p className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">{formatCurrency(currentTotals.expense)}</p>
          </div>
        </motion.div>
      </div>

      {/* Statistics Section */}
      <div className="pt-2">
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <BarChart3 className="text-indigo-600" size={24} />
          {t('statistics')}
        </h2>
        
        <div className="space-y-4">
          {/* 1. Bar Chart: Miditra / Mivoaka */}
          <motion.div custom={3} initial="hidden" animate="visible" variants={cardVariants} className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-base font-bold text-slate-700 mb-4">{t('last7days')}</h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} dy={10} />
                  <YAxis tickFormatter={(value) => value === 0 ? '0' : `${value / 1000}k`} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}} 
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px', fontSize: '12px', fontWeight: 'bold' }} />
                  <Bar dataKey={t('income')} fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar dataKey={t('expense')} fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* 2. Pie Chart: Fandaniana */}
          <motion.div custom={4} initial="hidden" animate="visible" variants={cardVariants} className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-base font-bold text-slate-700 mb-4">{t('thisMonth')}</h3>
            {expensesByCategory.length > 0 ? (
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expensesByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                      labelLine={false}
                      label={renderCustomizedLabel}
                    >
                      {expensesByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getCategoryDetails(entry.originalName, 'expense').color.split(' ')[0].replace('bg-', '').replace('-100', '-500')} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[250px] flex flex-col items-center justify-center text-slate-400">
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-2">
                  <Minus size={20} className="text-slate-300" />
                </div>
                <p className="text-sm font-bold">{t('noExpenses')}</p>
              </div>
            )}
          </motion.div>

          {/* 3. Line Chart: Bénéfice */}
          <motion.div custom={5} initial="hidden" animate="visible" variants={cardVariants} className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-base font-bold text-slate-700 mb-4">{t('profit6months')}</h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} dy={10} />
                  <YAxis tickFormatter={(value) => value === 0 ? '0' : `${value / 1000}k`} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px', fontSize: '12px', fontWeight: 'bold' }} />
                  <Line type="monotone" dataKey={t('balance')} stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6, strokeWidth: 0, fill: '#3b82f6' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

