
import React, { useState } from 'react';
import { ExchangeRateConfig, TransactionType, Currency, JournalEntry } from '../types';
import { Landmark, Save, Wallet, Plus, Minus, DollarSign, Euro } from 'lucide-react';
import NumericInput from './NumericInput';

interface SettingsProps {
  rates: ExchangeRateConfig;
  onUpdateRates: (rates: ExchangeRateConfig) => void;
  addTransaction: (type: TransactionType, entries: Omit<JournalEntry, 'id' | 'transactionId' | 'date'>[], description: string) => void;
  mainBoxId: string;
}

const Settings: React.FC<SettingsProps> = ({ rates, onUpdateRates, addTransaction, mainBoxId }) => {
  const [localRates, setLocalRates] = useState<ExchangeRateConfig>({ ...rates });
  const [capitalAmount, setCapitalAmount] = useState('');
  const [capitalCurrency, setCapitalCurrency] = useState<Currency>(Currency.USD);
  const [capitalAction, setCapitalAction] = useState<'ADD' | 'SUB'>('ADD');

  const handleUpdateRates = () => {
    onUpdateRates(localRates);
    alert('تم تحديث أسعار الصرف في النظام بنجاح');
  };

  const handleCapitalUpdate = () => {
    const amt = parseFloat(capitalAmount);
    if (!amt || amt <= 0) return;

    const entries = [
      { accountId: mainBoxId, currency: capitalCurrency, amount: capitalAction === 'ADD' ? amt : -amt, description: capitalAction === 'ADD' ? 'ضخ رأس مال جديد' : 'سحب من رأس المال' },
      { accountId: 'opening-equity', currency: capitalCurrency, amount: capitalAction === 'ADD' ? -amt : amt, description: capitalAction === 'ADD' ? 'زيادة رأس المال' : 'تخفيض رأس المال' }
    ];

    addTransaction(TransactionType.CAPITAL, entries, capitalAction === 'ADD' ? 'تعديل رأس المال (زيادة)' : 'تعديل رأس المال (تخفيض)');
    setCapitalAmount('');
    alert('تم تنفيذ قيد رأس المال بنجاح');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Exchange Rates Settings */}
      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-8 bg-[#020617] text-white flex items-center justify-between">
           <div className="flex items-center gap-4">
              <Landmark className="text-indigo-400" size={28} />
              <div>
                 <h3 className="text-xl font-black">إدارة أسعار الصرف الحالية</h3>
                 <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Global Market Exchange Rates</p>
              </div>
           </div>
           <button onClick={handleUpdateRates} className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black text-xs hover:bg-indigo-700 shadow-lg flex items-center gap-2 transition-all">
              <Save size={16} /> حفظ الأسعار
           </button>
        </div>
        <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <h4 className="font-black text-slate-800 flex items-center gap-2"><DollarSign size={18} className="text-emerald-500"/> دولار أمريكي (USD)</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase">سعر الشراء</label>
                <NumericInput value={localRates.usdBuy} onChange={(v) => setLocalRates({...localRates, usdBuy: parseFloat(v)||0})} className="w-full border-2 border-slate-50 bg-slate-50 rounded-xl p-3 font-black text-lg text-emerald-600" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase">سعر البيع</label>
                <NumericInput value={localRates.usdSell} onChange={(v) => setLocalRates({...localRates, usdSell: parseFloat(v)||0})} className="w-full border-2 border-slate-50 bg-slate-50 rounded-xl p-3 font-black text-lg text-rose-600" />
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <h4 className="font-black text-slate-800 flex items-center gap-2"><Euro size={18} className="text-amber-500"/> يورو أوروبي (EUR)</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase">سعر الشراء</label>
                <NumericInput value={localRates.eurBuy} onChange={(v) => setLocalRates({...localRates, eurBuy: parseFloat(v)||0})} className="w-full border-2 border-slate-50 bg-slate-50 rounded-xl p-3 font-black text-lg text-emerald-600" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase">سعر البيع</label>
                <NumericInput value={localRates.eurSell} onChange={(v) => setLocalRates({...localRates, eurSell: parseFloat(v)||0})} className="w-full border-2 border-slate-50 bg-slate-50 rounded-xl p-3 font-black text-lg text-rose-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Capital Management Settings */}
      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-8 bg-indigo-50 border-b border-slate-100 flex items-center gap-4">
           <Wallet className="text-indigo-600" size={28} />
           <div>
              <h3 className="text-xl font-black text-slate-800">إدارة رأس المال</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Equity & Capital Management</p>
           </div>
        </div>
        <div className="p-10 space-y-8">
           <div className="flex bg-slate-50 p-1.5 rounded-2xl gap-2 w-fit">
              <button onClick={() => setCapitalAction('ADD')} className={`px-8 py-3 rounded-xl font-black text-xs transition-all flex items-center gap-2 ${capitalAction === 'ADD' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400'}`}><Plus size={14}/> ضخ مبالغ</button>
              <button onClick={() => setCapitalAction('SUB')} className={`px-8 py-3 rounded-xl font-black text-xs transition-all flex items-center gap-2 ${capitalAction === 'SUB' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400'}`}><Minus size={14}/> سحب مبالغ</button>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase">المبلغ</label>
                <NumericInput value={capitalAmount} onChange={setCapitalAmount} placeholder="0.00" className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl p-4 font-black text-2xl text-slate-800" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase">العملة</label>
                <select value={capitalCurrency} onChange={(e) => setCapitalCurrency(e.target.value as Currency)} className="w-full border-2 border-slate-50 bg-slate-50 rounded-2xl p-4 font-black text-slate-700">
                  <option value={Currency.USD}>USD - دولار</option>
                  <option value={Currency.IQD}>IQD - دينار</option>
                  <option value={Currency.EUR}>EUR - يورو</option>
                </select>
              </div>
           </div>
           
           <button onClick={handleCapitalUpdate} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-lg shadow-xl hover:bg-black transition-all">تـنـفـيـذ تـعـديل رأس المال</button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
