
import React, { useState } from 'react';
import { Account, AccountBalance, AccountCategory } from '../types';
import { UserPlus, Trash2, Search, Tag, Users, ArrowDownCircle, ArrowUpCircle, Plus, Wallet, MoreVertical } from 'lucide-react';
import ConfirmModal from './ConfirmModal';
import NumericInput from './NumericInput';

interface AccountsProps {
  accounts: Account[];
  addAccount: (name: string, iqd: number, usd: number, eur: number, category: AccountCategory) => void;
  deleteAccount: (id: string) => void;
  calculateBalances: (id: string) => AccountBalance;
}

const Accounts: React.FC<AccountsProps> = ({ accounts, addAccount, deleteAccount, calculateBalances }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<AccountCategory>('CUSTOMER');
  const [search, setSearch] = useState('');
  const [accToDelete, setAccToDelete] = useState<Account | null>(null);
  
  const [initIqd, setInitIqd] = useState('');
  const [initUsd, setInitUsd] = useState('');
  const [initEur, setInitEur] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      addAccount(
        name.trim(), 
        parseFloat(initIqd) || 0, 
        parseFloat(initUsd) || 0, 
        parseFloat(initEur) || 0, 
        category
      );
      setName(''); setInitIqd(''); setInitUsd(''); setInitEur('');
      setShowAdvanced(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <ConfirmModal 
        isOpen={!!accToDelete}
        title="تأكيد حذف الحساب"
        message={`هل أنت متأكد من حذف "${accToDelete?.name}"؟`}
        onConfirm={() => { deleteAccount(accToDelete!.id); setAccToDelete(null); }}
        onCancel={() => setAccToDelete(null)}
      />

      <div className="bg-white p-6 md:p-10 rounded-[1.5rem] md:rounded-[2.5rem] shadow-xl border border-slate-100">
        <h3 className="text-xl md:text-2xl font-black mb-6 flex items-center gap-3">
          <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg">
            <Plus size={20} />
          </div>
          إضافة حساب جديد
        </h3>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-1">الاسم الكامل</label>
              <input 
                type="text" value={name} onChange={(e) => setName(e.target.value)}
                placeholder="اسم الحساب..."
                className="w-full border-2 border-slate-50 bg-slate-50/50 rounded-2xl px-5 py-3.5 focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold focus:border-indigo-500 transition-all text-sm"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-1">نوع الحساب</label>
              <select 
                value={category} 
                onChange={(e) => setCategory(e.target.value as AccountCategory)}
                className="w-full border-2 border-slate-50 bg-slate-50/50 rounded-2xl px-4 py-3.5 font-black text-slate-700 outline-none focus:border-indigo-500 text-sm appearance-none"
              >
                <option value="CUSTOMER">عميل (Customer)</option>
                <option value="INCOME">إيرادات (Income)</option>
                <option value="EXPENSE">مصاريف (Expense)</option>
              </select>
            </div>
          </div>

          <div>
            <button 
              type="button" 
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-[10px] font-black text-indigo-500 uppercase tracking-widest hover:underline"
            >
              {showAdvanced ? '- إخفاء الأرصدة الافتتاحية' : '+ أرصدة افتتاحية'}
            </button>
            
            {showAdvanced && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 p-5 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase">IQD</label>
                  <NumericInput value={initIqd} onChange={setInitIqd} placeholder="0" className="w-full border border-slate-200 bg-white rounded-xl p-2.5 font-bold text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase">USD</label>
                  <NumericInput value={initUsd} onChange={setInitUsd} placeholder="0.00" className="w-full border border-slate-200 bg-white rounded-xl p-2.5 font-bold text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase">EUR</label>
                  <NumericInput value={initEur} onChange={setInitEur} placeholder="0.00" className="w-full border border-slate-200 bg-white rounded-xl p-2.5 font-bold text-sm" />
                </div>
              </div>
            )}
          </div>

          <button className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-xl hover:bg-indigo-700 active:scale-[0.98] transition-all">
             تسجيل الحساب
          </button>
        </form>
      </div>

      <div className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] shadow-xl overflow-hidden border border-slate-100">
        <div className="p-6 md:p-8 bg-slate-50/50 flex flex-col md:flex-row items-center justify-between gap-4">
          <h3 className="font-black text-lg text-slate-800 self-start">الدليل المحاسبي</h3>
          <div className="relative w-full md:w-80">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث سريع..."
              className="w-full pr-10 pl-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none"
            />
          </div>
        </div>

        {/* Desktop View Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase">
              <tr>
                <th className="p-6">الفئة</th>
                <th className="p-6">الاسم</th>
                <th className="p-6">IQD</th>
                <th className="p-6">USD</th>
                <th className="p-6">EUR</th>
                <th className="p-6 text-center">خيارات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {accounts.filter(a => a.name.includes(search) && a.type !== 'SYSTEM').map(acc => {
                const b = calculateBalances(acc.id);
                return (
                  <tr key={acc.id} className="hover:bg-indigo-50/20 transition-colors group">
                    <td className="p-6">
                      <span className={`px-2 py-1 rounded-lg text-[10px] font-bold ${acc.category === 'CUSTOMER' ? 'bg-indigo-50 text-indigo-600' : acc.category === 'INCOME' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        {acc.category === 'CUSTOMER' ? 'عميل' : acc.category === 'INCOME' ? 'إيراد' : 'مصروف'}
                      </span>
                    </td>
                    <td className="p-6 font-black text-slate-800">{acc.name}</td>
                    <td className={`p-6 font-mono font-black ${b.iqd >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{b.iqd.toLocaleString()}</td>
                    <td className={`p-6 font-mono font-black ${b.usd >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{b.usd.toLocaleString()}</td>
                    <td className={`p-6 font-mono font-black ${b.eur >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{b.eur.toLocaleString()}</td>
                    <td className="p-6 text-center">
                      {acc.type !== 'MAIN_BOX' && (
                        <button onClick={() => setAccToDelete(acc)} className="p-2 text-slate-300 hover:text-rose-600 opacity-0 group-hover:opacity-100">
                          <Trash2 size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile View Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {accounts.filter(a => a.name.includes(search) && a.type !== 'SYSTEM').map(acc => {
            const b = calculateBalances(acc.id);
            return (
              <div key={acc.id} className="p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-black text-slate-800 text-sm">{acc.name}</h4>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${acc.category === 'CUSTOMER' ? 'bg-indigo-50 text-indigo-600' : acc.category === 'INCOME' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      {acc.category === 'CUSTOMER' ? 'عميل' : acc.category === 'INCOME' ? 'إيراد' : 'مصروف'}
                    </span>
                  </div>
                  {acc.type !== 'MAIN_BOX' && (
                    <button onClick={() => setAccToDelete(acc)} className="p-2 text-slate-300 hover:text-rose-600">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-slate-50 p-2 rounded-xl">
                    <p className="text-[8px] text-slate-400 font-black mb-1">IQD</p>
                    <p className={`text-[10px] font-black font-mono truncate ${b.iqd >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{b.iqd.toLocaleString()}</p>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl">
                    <p className="text-[8px] text-slate-400 font-black mb-1">USD</p>
                    <p className={`text-[10px] font-black font-mono truncate ${b.usd >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{b.usd.toLocaleString()}</p>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl">
                    <p className="text-[8px] text-slate-400 font-black mb-1">EUR</p>
                    <p className={`text-[10px] font-black font-mono truncate ${b.eur >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{b.eur.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  );
};

export default Accounts;
