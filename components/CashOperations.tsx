
import React, { useState, useMemo } from 'react';
import { Account, TransactionType, Currency, JournalEntry, AccountBalance } from '../types';
import { ArrowDownCircle, ArrowUpCircle, User, Receipt, Tag, Landmark, Calculator, Euro, Wallet, ChevronRight } from 'lucide-react';
import NumericInput from './NumericInput';

interface CashOpsProps {
  accounts: Account[];
  addTransaction: (type: TransactionType, entries: Omit<JournalEntry, 'id' | 'transactionId' | 'date'>[], description: string) => void;
  mainBoxId: string;
  calculateBalances: (id: string) => AccountBalance;
}

const CashOperations: React.FC<CashOpsProps> = ({ accounts, addTransaction, mainBoxId, calculateBalances }) => {
  const [opType, setOpType] = useState<'CUSTOMER' | 'OPERATIONAL'>('CUSTOMER');
  const [subType, setSubType] = useState<TransactionType>(TransactionType.RECEIPT);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [sourceAccountId, setSourceAccountId] = useState(mainBoxId);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<Currency>(Currency.IQD);
  const [description, setDescription] = useState('');
  const [success, setSuccess] = useState(false);

  const targetBalance = useMemo(() => calculateBalances(selectedAccountId), [selectedAccountId, success, calculateBalances]);
  const sourceBalance = useMemo(() => calculateBalances(sourceAccountId), [sourceAccountId, success, calculateBalances]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccountId || !amount || parseFloat(amount) <= 0) return;

    const numAmount = parseFloat(amount);
    let entries: Omit<JournalEntry, 'id' | 'transactionId' | 'date'>[] = [];
    const targetAccountObj = accounts.find(a => a.id === selectedAccountId);
    const sourceAccountObj = accounts.find(a => a.id === sourceAccountId);

    if (opType === 'OPERATIONAL') {
      if (subType === TransactionType.RECEIPT) {
        // قيد إيراد: زيادة رصيد المصدر (الصندوق) ونقص رصيد بند الإيراد (ليظهر كربح)
        entries = [
          { accountId: sourceAccountId, currency, amount: numAmount, description: description || `قبض إيراد (${targetAccountObj?.name})` },
          { accountId: selectedAccountId, currency, amount: -numAmount, description: description || `إثبات إيراد: ${targetAccountObj?.name} عبر ${sourceAccountObj?.name}` }
        ];
      } else {
        // قيد مصروف: نقص رصيد المصدر (الصندوق) وزيادة رصيد بند المصروف (ليظهر كخسارة)
        entries = [
          { accountId: sourceAccountId, currency, amount: -numAmount, description: description || `دفع مصروف (${targetAccountObj?.name})` },
          { accountId: selectedAccountId, currency, amount: numAmount, description: description || `إثبات مصروف: ${targetAccountObj?.name} عبر ${sourceAccountObj?.name}` }
        ];
      }
    } else {
      const boxEntryAmount = subType === TransactionType.RECEIPT ? numAmount : -numAmount;
      const secondaryEntryAmount = subType === TransactionType.RECEIPT ? -numAmount : numAmount;
      entries = [
        { accountId: mainBoxId, currency, amount: boxEntryAmount, description: description || (subType === TransactionType.RECEIPT ? `قبض من العميل ${targetAccountObj?.name}` : `صرف إلى العميل ${targetAccountObj?.name}`) },
        { accountId: selectedAccountId, currency, amount: secondaryEntryAmount, description: description || (subType === TransactionType.RECEIPT ? `دفعة نقدية مسددة` : `استلام نقدي`) }
      ];
    }

    addTransaction(subType, entries, description || (subType === TransactionType.RECEIPT ? 'سند قبض مالي' : 'سند صرف مالي'));
    setSelectedAccountId('');
    setAmount('');
    setDescription('');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const filteredTargetAccounts = accounts.filter(a => {
    if (opType === 'CUSTOMER') return a.type === 'CUSTOMER' && a.category === 'CUSTOMER';
    if (subType === TransactionType.RECEIPT) return a.category === 'INCOME';
    return a.category === 'EXPENSE';
  });

  const availableSources = accounts.filter(a => a.category === 'CUSTOMER' || a.type === 'MAIN_BOX');

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        {/* Header Tabs */}
        <div className="flex bg-slate-50 border-b border-slate-100 p-2 gap-2">
          <button 
            onClick={() => { setOpType('CUSTOMER'); setSubType(TransactionType.RECEIPT); setSourceAccountId(mainBoxId); setSelectedAccountId(''); }}
            className={`flex-1 py-4 px-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 ${opType === 'CUSTOMER' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-500 hover:bg-slate-200'}`}
          >
            <User size={18} /> سندات العملاء
          </button>
          <button 
            onClick={() => { setOpType('OPERATIONAL'); setSelectedAccountId(''); setSourceAccountId(mainBoxId); }}
            className={`flex-1 py-4 px-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 ${opType === 'OPERATIONAL' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-500 hover:bg-slate-200'}`}
          >
            <Receipt size={18} /> إيرادات ومصاريف عامة
          </button>
        </div>

        {/* Action Toggle */}
        <div className="flex px-8 pt-8 gap-4">
          <button 
            type="button"
            onClick={() => setSubType(TransactionType.RECEIPT)}
            className={`flex-1 py-5 rounded-2xl font-black flex items-center justify-center gap-3 transition-all border-2 ${subType === TransactionType.RECEIPT ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-lg shadow-emerald-100' : 'bg-white border-slate-100 text-slate-300'}`}
          >
            <ArrowDownCircle size={24} /> {opType === 'OPERATIONAL' ? 'قبض إيراد (ربح)' : 'سند قبض من عميل'}
          </button>
          <button 
            type="button"
            onClick={() => setSubType(TransactionType.PAYMENT)}
            className={`flex-1 py-5 rounded-2xl font-black flex items-center justify-center gap-3 transition-all border-2 ${subType === TransactionType.PAYMENT ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-lg shadow-rose-100' : 'bg-white border-slate-100 text-slate-300'}`}
          >
            <ArrowUpCircle size={24} /> {opType === 'OPERATIONAL' ? 'صرف مصروف (خسارة)' : 'سند صرف إلى عميل'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Source Account (Only for Operational) */}
            <div className={`space-y-2 transition-all ${opType === 'OPERATIONAL' ? 'opacity-100 translate-y-0' : 'opacity-50 pointer-events-none'}`}>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mr-1">المصدر المالي (من أين؟)</label>
              <div className="relative">
                <Wallet size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-500" />
                <select 
                  value={sourceAccountId} 
                  onChange={(e) => setSourceAccountId(e.target.value)}
                  className="w-full border-2 border-slate-100 bg-slate-50/50 rounded-2xl pr-12 pl-4 py-4 font-black text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition-all appearance-none"
                  disabled={opType === 'CUSTOMER'}
                >
                  {availableSources.map(acc => (
                    <option key={acc.id} value={acc.id}>{acc.name} (رصيده الحالي)</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Target Account */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mr-1">
                {opType === 'OPERATIONAL' ? (subType === TransactionType.RECEIPT ? 'بند الإيراد (إلى أين؟)' : 'بند المصروف (لماذا؟)') : 'حساب العميل المعني'}
              </label>
              <div className="relative">
                <Tag size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <select 
                  value={selectedAccountId} 
                  onChange={(e) => setSelectedAccountId(e.target.value)}
                  className="w-full border-2 border-slate-100 bg-slate-50/50 rounded-2xl pr-12 pl-4 py-4 font-black text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition-all appearance-none"
                  required
                >
                  <option value="">-- اختر من القائمة --</option>
                  {filteredTargetAccounts.map(acc => (
                    <option key={acc.id} value={acc.id}>{acc.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mr-1">المبلغ المراد تقييده</label>
              <NumericInput 
                value={amount}
                onChange={setAmount}
                placeholder="0.00"
                className="w-full border-2 border-slate-100 bg-slate-50 rounded-2xl px-6 py-5 outline-none text-3xl font-black text-slate-800 shadow-inner"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mr-1">العملة</label>
              <select 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="w-full border-2 border-slate-100 bg-slate-50 rounded-2xl px-5 py-5 focus:border-indigo-500 outline-none font-black text-slate-700"
              >
                <option value={Currency.IQD}>دينار عراقي (IQD)</option>
                <option value={Currency.USD}>دولار أمريكي (USD)</option>
                <option value={Currency.EUR}>يورو أوروبي (EUR)</option>
              </select>
            </div>
          </div>

          {/* Visual Preview */}
          {amount && selectedAccountId && (
            <div className="bg-slate-900 rounded-[2rem] p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden animate-in zoom-in-95 duration-300">
               <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
               <div className="text-center md:text-right">
                  <p className="text-slate-500 text-[10px] font-black uppercase mb-1">الحساب المستفيد</p>
                  <p className="text-xl font-black text-emerald-400">{subType === TransactionType.RECEIPT ? accounts.find(a => a.id === sourceAccountId)?.name : accounts.find(a => a.id === selectedAccountId)?.name}</p>
               </div>
               <div className="flex flex-col items-center">
                  <span className="text-[9px] font-black text-slate-600 uppercase mb-2">القيمة المالية</span>
                  <div className="px-6 py-2 bg-white/5 border border-white/10 rounded-full font-mono font-black text-2xl">
                    {parseFloat(amount).toLocaleString()} {currency}
                  </div>
               </div>
               <div className="text-center md:text-left">
                  <p className="text-slate-500 text-[10px] font-black uppercase mb-1">الحساب المسدد</p>
                  <p className="text-xl font-black text-rose-400">{subType === TransactionType.RECEIPT ? accounts.find(a => a.id === selectedAccountId)?.name : accounts.find(a => a.id === sourceAccountId)?.name}</p>
               </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mr-1">بيان العملية (اختياري)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="اكتب تفاصيل إضافية للذكرى..."
              className="w-full border-2 border-slate-100 bg-slate-50/50 rounded-2xl px-6 py-4 focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold text-slate-600"
            />
          </div>

          <button 
            type="submit"
            className={`w-full py-6 rounded-3xl font-black text-white text-xl shadow-2xl transition-all transform active:scale-95 ${subType === TransactionType.RECEIPT ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'}`}
          >
            تـرحـيـل الـقـيـد الـمـالـي فـوراً
          </button>

          {success && (
            <div className="bg-emerald-500 p-5 rounded-[1.5rem] text-white font-black text-center shadow-lg animate-in fade-in zoom-in-95 duration-300">
              تم تحديث الأرصدة وتسجيل العملية في السحاب بنجاح!
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default CashOperations;
