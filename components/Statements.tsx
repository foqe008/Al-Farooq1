
import React, { useState, useMemo } from 'react';
import { Account, Transaction, Currency, AccountBalance, User } from '../types';
import { 
  Printer, Search, DollarSign, Wallet, Edit3, Trash2, 
  FileDown, Euro, Calendar, Clock, User as UserIcon, 
  ChevronDown, Layout, Filter
} from 'lucide-react';
import ConfirmModal from './ConfirmModal';
import NumericInput from './NumericInput';

interface StatementsProps {
  accounts: Account[];
  transactions: Transaction[];
  calculateBalances: (id: string) => AccountBalance;
  updateTransaction: (transactionId: string, updatedFields: Partial<Transaction>) => void;
  deleteTransaction: (transactionId: string) => void;
  users: User[];
}

const Statements: React.FC<StatementsProps> = ({ accounts, transactions, calculateBalances, updateTransaction, deleteTransaction, users }) => {
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [editDesc, setEditDesc] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [showUserColumn, setShowUserColumn] = useState(false);
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [transactionToDeleteId, setTransactionToDeleteId] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const [fromDate, setFromDate] = useState(todayStr);
  const [toDate, setToDate] = useState(todayStr);

  const accountHistory = useMemo(() => {
    if (!selectedAccountId) return { iqd: [], usd: [], eur: [] };
    
    const startTimestamp = new Date(fromDate + 'T00:00:00').getTime();
    const endTimestamp = new Date(toDate + 'T23:59:59').getTime();

    const allAccountEntries = transactions
      .flatMap(tx => tx.entries
        .filter(entry => entry.accountId === selectedAccountId)
        .map(entry => ({ 
          ...entry, 
          type: tx.type, 
          serial: tx.serial, 
          parentTxId: tx.id,
          createdByName: users.find(u => u.id === tx.createdByUserId)?.fullName || 'نظام'
        }))
      )
      .sort((a, b) => a.date - b.date);

    let runningIqd = 0, runningUsd = 0, runningEur = 0;
    const entriesWithBalances = allAccountEntries.map(entry => {
      if (entry.currency === Currency.IQD) {
        runningIqd += entry.amount;
        return { ...entry, running: runningIqd };
      } else if (entry.currency === Currency.USD) {
        runningUsd += entry.amount;
        return { ...entry, running: runningUsd };
      } else {
        runningEur += entry.amount;
        return { ...entry, running: runningEur };
      }
    });

    const filterByDateAndSearch = (item: any) => {
      const isWithinDate = item.date >= startTimestamp && item.date <= endTimestamp;
      if (!isWithinDate) return false;
      if (!historySearchTerm.trim()) return true;
      const term = historySearchTerm.toLowerCase();
      return item.description.toLowerCase().includes(term) || item.serial.toString().includes(term);
    };

    const filtered = entriesWithBalances.filter(filterByDateAndSearch);
    return { 
      iqd: filtered.filter(e => e.currency === Currency.IQD), 
      usd: filtered.filter(e => e.currency === Currency.USD),
      eur: filtered.filter(e => e.currency === Currency.EUR) 
    };
  }, [selectedAccountId, transactions, users, historySearchTerm, fromDate, toDate]);

  const selectedAccount = accounts.find(a => a.id === selectedAccountId);
  const balances = selectedAccountId ? calculateBalances(selectedAccountId) : { iqd: 0, usd: 0, eur: 0 };

  const renderTable = (data: any[], title: string, currency: string, icon: any) => {
    if (data.length === 0) return null;
    return (
      <div className="bg-white rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div className="p-4 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-xl shadow-sm">{icon}</div>
            <h3 className="font-black text-slate-800 text-sm md:text-base">{title}</h3>
          </div>
          <div className="text-right sm:text-left bg-indigo-50 px-4 py-1.5 rounded-full">
            <span className="text-[10px] font-black text-indigo-400 uppercase ml-2">الرصيد في الفترة:</span>
            <span className="text-sm font-black text-indigo-600">{data[data.length-1].running.toLocaleString()} {currency}</span>
          </div>
        </div>
        
        {/* Responsive Table Wrapper */}
        <div className="overflow-x-auto overflow-y-hidden">
          <table className="w-full text-right text-[11px] md:text-sm">
            <thead className="bg-slate-50 text-slate-400 font-black uppercase tracking-widest border-b border-slate-100">
              <tr>
                <th className="p-4 text-center">#</th>
                <th className="p-4">التاريخ</th>
                <th className="p-4 min-w-[150px]">البيان</th>
                <th className="p-4">مدين (+)</th>
                <th className="p-4">دائن (-)</th>
                <th className="p-4 bg-slate-100/50">الرصيد الجاري</th>
                <th className="p-4 no-print text-center">خيارات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.map((entry) => (
                <tr key={entry.id} className="hover:bg-indigo-50/20 transition-colors">
                  <td className="p-4 font-mono font-bold text-slate-400 text-center">#{entry.serial}</td>
                  <td className="p-4 whitespace-nowrap text-slate-500">{new Date(entry.date).toLocaleDateString('ar-EG', {month: 'numeric', day: 'numeric'})}</td>
                  <td className="p-4 font-bold text-slate-700 leading-tight">{entry.description}</td>
                  <td className="p-4 text-emerald-600 font-black">{entry.amount > 0 ? entry.amount.toLocaleString() : '-'}</td>
                  <td className="p-4 text-rose-600 font-black">{entry.amount < 0 ? Math.abs(entry.amount).toLocaleString() : '-'}</td>
                  <td className={`p-4 font-mono font-black bg-slate-100/20 ${entry.running >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
                    {entry.running.toLocaleString()}
                  </td>
                  <td className="p-4 text-center no-print">
                    <div className="flex justify-center gap-1">
                      <button onClick={() => setEditingTx(transactions.find(t => t.id === entry.parentTxId) || null)} className="p-1.5 text-slate-400 hover:text-indigo-600"><Edit3 size={14} /></button>
                      <button onClick={() => setTransactionToDeleteId(entry.parentTxId)} className="p-1.5 text-slate-400 hover:text-rose-600"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-6xl mx-auto">
      <ConfirmModal 
        isOpen={!!transactionToDeleteId}
        title="حذف حركة"
        message="هل أنت متأكد؟"
        onConfirm={() => { deleteTransaction(transactionToDeleteId!); setTransactionToDeleteId(null); }}
        onCancel={() => setTransactionToDeleteId(null)}
      />

      <div className="bg-white p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] shadow-xl border border-slate-100 no-print">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-1">الحساب</label>
            <select 
              value={selectedAccountId} 
              onChange={(e) => setSelectedAccountId(e.target.value)} 
              className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl px-4 py-3 font-bold text-sm outline-none focus:border-indigo-500"
            >
              <option value="">-- اختر حساباً --</option>
              {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-1">من</label>
              <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl px-2 py-3 font-bold text-xs outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-1">إلى</label>
              <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl px-2 py-3 font-bold text-xs outline-none" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-1">بحث</label>
            <div className="relative">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" value={historySearchTerm} onChange={(e) => setHistorySearchTerm(e.target.value)} placeholder="رقم أو بيان..." className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl pr-9 pl-4 py-3 font-bold text-sm outline-none" />
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex justify-between items-center no-print">
           <button onClick={() => window.print()} className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-sm shadow-lg flex items-center gap-2">
              <Printer size={16} /> طباعة الكشف
           </button>
           <button onClick={() => setShowUserColumn(!showUserColumn)} className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
              {showUserColumn ? 'إخفاء الموظف' : 'إظهار الموظف'}
           </button>
        </div>
      </div>

      {selectedAccountId && (
        <div className="space-y-6">
          <div className="bg-[#020617] rounded-[1.5rem] md:rounded-[2.5rem] p-6 md:p-10 text-white shadow-2xl relative overflow-hidden print:bg-white print:text-slate-900 print:border print:border-slate-200 print:shadow-none">
             <div className="relative z-10">
                <p className="text-indigo-400 text-[9px] font-black uppercase tracking-widest mb-1">تقرير الحساب المالي لـ:</p>
                <h2 className="text-2xl md:text-4xl font-black mb-6 truncate">{selectedAccount?.name}</h2>
                <div className="flex flex-wrap gap-3">
                   <div className="bg-white/5 border border-white/5 px-4 py-2 rounded-2xl">
                      <p className="text-[8px] text-slate-500 font-black uppercase">IQD</p>
                      <p className={`font-black ${balances.iqd >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{balances.iqd.toLocaleString()}</p>
                   </div>
                   <div className="bg-white/5 border border-white/5 px-4 py-2 rounded-2xl">
                      <p className="text-[8px] text-slate-500 font-black uppercase">USD</p>
                      <p className={`font-black ${balances.usd >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{balances.usd.toLocaleString()}</p>
                   </div>
                </div>
             </div>
          </div>

          {renderTable(accountHistory.iqd, "حركة الدينار العراقي", "IQD", <Wallet className="text-indigo-600" />)}
          {renderTable(accountHistory.usd, "حركة الدولار الأمريكي", "USD", <DollarSign className="text-emerald-600" />)}
          {renderTable(accountHistory.eur, "حركة اليورو الأوروبي", "EUR", <Euro className="text-amber-600" />)}
        </div>
      )}
    </div>
  );
};

export default Statements;
