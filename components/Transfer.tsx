
import React, { useState } from 'react';
import { Account, TransactionType, Currency, JournalEntry } from '../types';
import { ArrowLeftRight } from 'lucide-react';
import NumericInput from './NumericInput';

interface TransferProps {
  accounts: Account[];
  addTransaction: (type: TransactionType, entries: Omit<JournalEntry, 'id' | 'transactionId' | 'date'>[], description: string) => void;
}

const Transfer: React.FC<TransferProps> = ({ accounts, addTransaction }) => {
  const [fromAccount, setFromAccount] = useState('');
  const [toAccount, setToAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<Currency>(Currency.IQD);
  const [description, setDescription] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromAccount || !toAccount || fromAccount === toAccount || !amount || parseFloat(amount) <= 0) return;

    const numAmount = parseFloat(amount);
    
    const entries = [
      {
        accountId: fromAccount,
        currency,
        amount: -numAmount,
        description: description || `تحويل إلى ${accounts.find(a => a.id === toAccount)?.name}`
      },
      {
        accountId: toAccount,
        currency,
        amount: numAmount,
        description: description || `تحويل من ${accounts.find(a => a.id === fromAccount)?.name}`
      }
    ];

    addTransaction(TransactionType.TRANSFER, entries, description || 'عملية مقاصة / تحويل رصيد');
    
    setFromAccount('');
    setToAccount('');
    setAmount('');
    setDescription('');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in duration-500">
      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-8 bg-indigo-600 text-white flex items-center gap-4">
          <div className="p-3 bg-white/10 rounded-2xl shadow-inner">
            <ArrowLeftRight size={28} />
          </div>
          <div>
            <h3 className="text-xl font-black">مقاصة وتحويل أرصدة</h3>
            <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest">Internal Transfer System</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mr-1">من حساب (المحول منه)</label>
              <select 
                value={fromAccount} 
                onChange={(e) => setFromAccount(e.target.value)}
                className="w-full border-2 border-slate-50 bg-slate-50/50 rounded-2xl px-5 py-4 focus:border-indigo-500 outline-none font-bold text-slate-700 transition-all appearance-none"
                required
              >
                <option value="">اختر حساباً...</option>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.name} ({acc.type === 'MAIN_BOX' ? 'صندوق' : 'عميل'})</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mr-1">إلى حساب (المحول له)</label>
              <select 
                value={toAccount} 
                onChange={(e) => setToAccount(e.target.value)}
                className="w-full border-2 border-slate-50 bg-slate-50/50 rounded-2xl px-5 py-4 focus:border-indigo-500 outline-none font-bold text-slate-700 transition-all appearance-none"
                required
              >
                <option value="">اختر حساباً...</option>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.name} ({acc.type === 'MAIN_BOX' ? 'صندوق' : 'عميل'})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mr-1">المبلغ</label>
              <NumericInput 
                value={amount}
                onChange={setAmount}
                placeholder="0.00"
                className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl px-6 py-4 outline-none font-black text-2xl text-slate-800 shadow-inner"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mr-1">العملة</label>
              <select 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl px-5 py-4 focus:border-indigo-500 outline-none font-bold text-slate-700"
              >
                <option value={Currency.IQD}>IQD - دينار عراقي</option>
                <option value={Currency.USD}>USD - دولار أمريكي</option>
                <option value={Currency.EUR}>EUR - يورو أوروبي</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mr-1">ملاحظات التحويل</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="وصف للتحويل..."
              className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl px-5 py-4 focus:border-indigo-500 outline-none font-bold text-slate-700"
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 py-5 rounded-2xl font-black text-white shadow-xl shadow-indigo-200 transition-all transform active:scale-95"
          >
            تنفيذ عملية التحويل
          </button>

          {success && (
            <div className="bg-emerald-500 p-4 rounded-2xl text-white font-black text-center animate-in zoom-in-95 duration-300">
              تمت عملية التحويل بنجاح!
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Transfer;
