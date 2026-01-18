
import React, { useState, useMemo, useEffect } from 'react';
import { Account, TransactionType, Currency, JournalEntry, ExchangeRateConfig } from '../types';
import { 
  RefreshCcw, 
  ArrowLeftRight, 
  DollarSign, 
  Wallet, 
  Euro, 
  User, 
  LayoutGrid, 
  ArrowRightLeft,
  ShoppingBag,
  Coins
} from 'lucide-react';
import NumericInput from './NumericInput';

interface ExchangeProps {
  accounts: Account[];
  addTransaction: (type: TransactionType, entries: Omit<JournalEntry, 'id' | 'transactionId' | 'date'>[], description: string) => void;
  mainBoxId: string;
  currentRates: ExchangeRateConfig;
}

const Exchange: React.FC<ExchangeProps> = ({ accounts, addTransaction, mainBoxId, currentRates }) => {
  const [mode, setMode] = useState<'DIRECT' | 'CUSTOMER'>('DIRECT');
  const [action, setAction] = useState<'BUY' | 'SELL'>('BUY');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [mainCurrency, setMainCurrency] = useState<Currency>(Currency.USD);
  const [counterCurrency, setCounterCurrency] = useState<Currency>(Currency.IQD);
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [success, setSuccess] = useState(false);

  // تحديث السعر تلقائياً عند تغيير العملة أو نوع العملية
  useEffect(() => {
    if (mainCurrency === Currency.USD && counterCurrency === Currency.IQD) {
      setRate(action === 'BUY' ? currentRates.usdBuy.toString() : currentRates.usdSell.toString());
    } else if (mainCurrency === Currency.EUR && counterCurrency === Currency.IQD) {
      setRate(action === 'BUY' ? currentRates.eurBuy.toString() : currentRates.eurSell.toString());
    } else {
      setRate(''); // تصفير السعر في حال عدم وجود إعداد مسبق
    }
  }, [mainCurrency, counterCurrency, action, currentRates]);

  const resultAmount = useMemo(() => {
    const amt = parseFloat(amount) || 0;
    const rt = parseFloat(rate) || 0;
    if (amt === 0 || rt === 0) return 0;
    if (mainCurrency === Currency.IQD) return amt / rt;
    return amt * rt;
  }, [amount, rate, mainCurrency]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amtNum = parseFloat(amount);
    const rtNum = parseFloat(rate);
    const resNum = resultAmount;

    if (amtNum <= 0 || rtNum <= 0 || mainCurrency === counterCurrency) return;

    let entries: Omit<JournalEntry, 'id' | 'transactionId' | 'date'>[] = [];
    const actionText = action === 'BUY' ? 'شراء' : 'بيع';
    const description = `تصريف ${actionText}: ${amtNum.toLocaleString()} ${mainCurrency} بسعر ${rtNum.toLocaleString()}`;

    if (mode === 'DIRECT') {
      const isGivingMain = action === 'SELL'; 
      entries = [
        { accountId: mainBoxId, currency: mainCurrency, amount: isGivingMain ? -amtNum : amtNum, description: `تصريف داخلي (${actionText})` },
        { accountId: mainBoxId, currency: counterCurrency, amount: isGivingMain ? resNum : -resNum, description: `تصريف داخلي (المقابل)` }
      ];
    } else {
      if (!selectedAccountId) return;
      entries = [
        { accountId: selectedAccountId, currency: mainCurrency, amount: action === 'BUY' ? -amtNum : amtNum, description: `${actionText} عملة` },
        { accountId: selectedAccountId, currency: counterCurrency, amount: action === 'BUY' ? resNum : -resNum, description: `تسوية التصريف` },
        { accountId: mainBoxId, currency: mainCurrency, amount: action === 'BUY' ? amtNum : -amtNum, description: `استلام من العميل` },
        { accountId: mainBoxId, currency: counterCurrency, amount: action === 'BUY' ? -resNum : resNum, description: `دفع للعميل` }
      ];
    }

    addTransaction(TransactionType.EXCHANGE, entries, description);
    setAmount('');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="bg-white p-2 rounded-3xl shadow-sm border border-slate-100 flex gap-2">
        <button onClick={() => setMode('DIRECT')} className={`flex-1 py-4 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 ${mode === 'DIRECT' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}><LayoutGrid size={18}/> تصريف الصندوق</button>
        <button onClick={() => setMode('CUSTOMER')} className={`flex-1 py-4 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 ${mode === 'CUSTOMER' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}><User size={18}/> تصريف للزبائن</button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 p-10 space-y-10">
        <div className="flex justify-center">
           <div className="bg-slate-50 p-2 rounded-2xl flex gap-2">
              <button onClick={() => setAction('BUY')} className={`px-8 py-3 rounded-xl font-black text-sm transition-all ${action === 'BUY' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400'}`}>شـراء العملة</button>
              <button onClick={() => setAction('SELL')} className={`px-8 py-3 rounded-xl font-black text-sm transition-all ${action === 'SELL' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400'}`}>بـيـع العملة</button>
           </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          {mode === 'CUSTOMER' && (
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">اختيار حساب العميل</label>
              <select value={selectedAccountId} onChange={(e) => setSelectedAccountId(e.target.value)} className="w-full border-2 border-slate-50 bg-slate-50/50 rounded-2xl px-6 py-4 font-bold text-slate-700 outline-none focus:border-indigo-500" required>
                <option value="">-- اختر من قائمة الزبائن --</option>
                {accounts.filter(a => a.category === 'CUSTOMER').map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase">المبلغ المراد تصريفه</label>
              <div className="flex gap-2 mb-2">
                {[Currency.USD, Currency.EUR, Currency.IQD].map(c => (
                  <button key={c} type="button" onClick={() => setMainCurrency(c)} className={`flex-1 py-2 rounded-xl text-[10px] font-black border-2 transition-all ${mainCurrency === c ? 'bg-indigo-50 border-indigo-600 text-indigo-700' : 'bg-white border-slate-50 text-slate-300'}`}>{c}</button>
                ))}
              </div>
              <NumericInput value={amount} onChange={setAmount} placeholder="أدخل المبلغ..." className="w-full border-2 border-slate-100 bg-slate-50 rounded-2xl p-5 font-black text-3xl text-slate-800" />
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase">سعر التصريف (Rate)</label>
              <div className="flex gap-2 mb-2">
                {[Currency.IQD, Currency.USD, Currency.EUR].map(c => (
                  <button key={c} type="button" disabled={mainCurrency === c} onClick={() => setCounterCurrency(c)} className={`flex-1 py-2 rounded-xl text-[10px] font-black border-2 transition-all disabled:opacity-20 ${counterCurrency === c ? 'bg-amber-50 border-amber-500 text-amber-700' : 'bg-white border-slate-50 text-slate-300'}`}>{c}</button>
                ))}
              </div>
              <NumericInput value={rate} onChange={setRate} placeholder="أدخل السعر..." className="w-full border-2 border-slate-100 bg-slate-50 rounded-2xl p-5 font-black text-3xl text-slate-800" />
            </div>
          </div>

          <div className="bg-[#020617] rounded-[2rem] p-8 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl">
             <div className="text-center md:text-right">
                <p className="text-indigo-400 text-[10px] font-black uppercase mb-1">المبلغ المقابل المستحق</p>
                <h2 className="text-4xl font-black">{resultAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })} <span className="text-xl text-indigo-500">{counterCurrency}</span></h2>
             </div>
             <ArrowRightLeft className="text-indigo-600 animate-pulse" size={32} />
             <div className="text-center md:text-left">
                <p className="text-slate-500 text-[10px] font-black uppercase mb-1">نوع العملية</p>
                <p className="text-lg font-bold">{action === 'BUY' ? 'استلام عملة ودفع المقابل' : 'دفع عملة واستلام المقابل'}</p>
             </div>
          </div>

          <button type="submit" className={`w-full py-6 rounded-3xl font-black text-white text-xl shadow-2xl transition-all transform active:scale-[0.98] ${action === 'BUY' ? 'bg-emerald-600 shadow-emerald-200' : 'bg-rose-600 shadow-rose-200'}`}>تـأكـيـد عـمـلـيـة الـتـصـريف</button>
        </form>
      </div>
    </div>
  );
};

export default Exchange;
