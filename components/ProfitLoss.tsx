
import React, { useMemo } from 'react';
import { Account, AccountBalance, Currency } from '../types';
import { TrendingUp, TrendingDown, DollarSign, Wallet, PieChart as PieIcon, ArrowUpCircle, ArrowDownCircle, Percent } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface ProfitLossProps {
  accounts: Account[];
  calculateBalances: (id: string) => AccountBalance;
}

const ProfitLoss: React.FC<ProfitLossProps> = ({ accounts, calculateBalances }) => {
  const reportData = useMemo(() => {
    // المصاريف عادة ما تكون مدينة (موجبة في نظامنا عند الدفع لها من الصندوق)
    const expenses = accounts.filter(a => a.category === 'EXPENSE').map(a => ({
      name: a.name,
      balances: calculateBalances(a.id)
    }));
    
    // الإيرادات عادة ما تكون دائنة (سالبة في نظامنا عند القبض منها للصندوق)
    const income = accounts.filter(a => a.category === 'INCOME').map(a => ({
      name: a.name,
      balances: calculateBalances(a.id)
    }));

    const totals = {
      // نحول القيم السالبة للإيرادات إلى موجبة للعرض
      iqdIncome: income.reduce((acc, curr) => acc + Math.abs(Math.min(0, curr.balances.iqd)), 0),
      usdIncome: income.reduce((acc, curr) => acc + Math.abs(Math.min(0, curr.balances.usd)), 0),
      // المصاريف هي المبالغ الموجبة في حسابات المصاريف
      iqdExpense: expenses.reduce((acc, curr) => acc + Math.max(0, curr.balances.iqd), 0),
      usdExpense: expenses.reduce((acc, curr) => acc + Math.max(0, curr.balances.usd), 0),
    };

    return { expenses, income, totals };
  }, [accounts, calculateBalances]);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const expenseChartData = reportData.expenses
    .filter(e => Math.max(0, e.balances.usd) > 0)
    .map(e => ({
      name: e.name,
      value: Math.max(0, e.balances.usd)
    }));

  const formatCurrency = (amount: number, currency: Currency) => {
    return Math.abs(amount).toLocaleString() + (currency === Currency.IQD ? ' د.ع' : ' $');
  };

  const netUsd = reportData.totals.usdIncome - reportData.totals.usdExpense;
  const netIqd = reportData.totals.iqdIncome - reportData.totals.iqdExpense;

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-3xl shadow-xl shadow-emerald-100/50 border border-emerald-50">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl">
              <ArrowUpCircle size={24} />
            </div>
            <span className="text-emerald-500 font-black text-xs uppercase tracking-widest">إجمالي الإيرادات (أرباح)</span>
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-slate-800">{formatCurrency(reportData.totals.usdIncome, Currency.USD)}</h3>
            <p className="text-slate-400 font-bold text-sm">{formatCurrency(reportData.totals.iqdIncome, Currency.IQD)}</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-xl shadow-rose-100/50 border border-rose-50">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-rose-100 text-rose-600 rounded-2xl">
              <ArrowDownCircle size={24} />
            </div>
            <span className="text-rose-500 font-black text-xs uppercase tracking-widest">إجمالي المصاريف (خسائر)</span>
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-slate-800">{formatCurrency(reportData.totals.usdExpense, Currency.USD)}</h3>
            <p className="text-slate-400 font-bold text-sm">{formatCurrency(reportData.totals.iqdExpense, Currency.IQD)}</p>
          </div>
        </div>

        <div className={`bg-white p-8 rounded-3xl shadow-xl border border-indigo-50 ${
          netUsd >= 0 ? 'shadow-indigo-100/50' : 'shadow-amber-100/50'
        }`}>
          <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-2xl ${
              netUsd >= 0 ? 'bg-indigo-100 text-indigo-600' : 'bg-amber-100 text-amber-600'
            }`}>
              <TrendingUp size={24} />
            </div>
            <span className="text-indigo-500 font-black text-xs uppercase tracking-widest">صافي الربح التشغيلي</span>
          </div>
          <div className="space-y-1">
            <h3 className={`text-2xl font-black ${
              netUsd >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}>
              {netUsd < 0 ? '-' : ''}{formatCurrency(netUsd, Currency.USD)}
            </h3>
            <p className="text-slate-400 font-bold text-sm">
              {netIqd < 0 ? '-' : ''}{formatCurrency(netIqd, Currency.IQD)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Expenses Table */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <PieIcon size={20} className="text-rose-600" />
              <h4 className="font-black text-slate-800">تفاصيل المصاريف التشغيلية</h4>
            </div>
            <span className="text-[10px] bg-rose-100 text-rose-700 px-2 py-1 rounded font-bold">خصم من الربح</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-50 text-slate-400">
                <tr>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs">البند / الحساب</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs">القيمة ($)</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs">النسبة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reportData.expenses.map((e, idx) => {
                  const val = Math.max(0, e.balances.usd);
                  const percentage = reportData.totals.usdExpense > 0 ? ((val / reportData.totals.usdExpense) * 100).toFixed(1) : '0';
                  return (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-bold text-slate-700">{e.name}</td>
                      <td className="p-4 font-mono font-bold text-rose-600">{val.toLocaleString()}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                             <div className="h-full bg-rose-400" style={{ width: `${percentage}%` }} />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400">{percentage}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {reportData.expenses.length === 0 && (
                  <tr>
                    <td colSpan={3} className="p-10 text-center text-slate-400 italic">لا توجد مصاريف مسجلة حالياً.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Expenses Chart */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 flex flex-col items-center justify-center">
          <div className="flex items-center gap-3 self-start mb-6">
             <Percent size={20} className="text-indigo-600" />
             <h4 className="font-black text-slate-800">توزيع المصاريف قطاعياً ($)</h4>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {expenseChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfitLoss;
