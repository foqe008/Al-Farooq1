
import React from 'react';
import { Account, AccountBalance, Transaction, Currency, ExchangeRateConfig } from '../types';
import { Wallet, DollarSign, Activity, Database, ShieldCheck, Lock, Landmark, Hash, Euro, Cloud, Globe, Server } from 'lucide-react';

interface DashboardProps {
  mainBoxBalance: AccountBalance;
  transactions: Transaction[];
  accounts: Account[];
  calculateBalances: (id: string) => AccountBalance;
  rates: ExchangeRateConfig;
}

const Dashboard: React.FC<DashboardProps> = ({ mainBoxBalance, transactions, accounts, calculateBalances, rates }) => {
  const formatCurrency = (amount: number, currency: Currency) => {
    return amount.toLocaleString(undefined, { minimumFractionDigits: currency === Currency.IQD ? 0 : 2 }) + (currency === Currency.IQD ? ' د.ع' : currency === Currency.USD ? ' $' : ' €');
  };

  const standing = accounts
    .filter(a => a.type === 'CUSTOMER')
    .reduce((acc, curr) => {
      const b = calculateBalances(curr.id);
      if (b.iqd > 0) acc.totalDebitIqd += b.iqd;
      if (b.usd > 0) acc.totalDebitUsd += b.usd;
      if (b.eur > 0) acc.totalDebitEur += b.eur;
      return acc;
    }, { totalDebitIqd: 0, totalDebitUsd: 0, totalDebitEur: 0 });

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Cloud Enterprise Status Banner - Teal Themed */}
      <div className="bg-[#020617] rounded-[1.5rem] md:rounded-[2.5rem] p-6 md:p-10 text-white flex flex-col md:flex-row flex-wrap gap-6 md:gap-12 items-start md:items-center border border-teal-500/10 shadow-2xl relative overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-teal-500/10 to-transparent pointer-events-none" />
         
         <div className="flex items-center gap-4 md:gap-6 md:border-l border-white/10 md:pl-12 w-full md:w-auto">
            <div className="p-3 md:p-5 bg-teal-500/10 rounded-2xl md:rounded-[1.5rem] text-teal-400 border border-teal-500/20 shadow-inner">
               <Server size={24} className="md:w-8 md:h-8" />
            </div>
            <div>
               <p className="text-[8px] md:text-[10px] font-black text-teal-600/60 uppercase tracking-[0.2em] mb-1">مركز المزامنة</p>
               <h4 className="text-sm md:text-base font-bold text-white flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                  متصل بالشبكة
               </h4>
            </div>
         </div>

         <div className="flex items-center gap-4 md:gap-6 md:border-l border-white/10 md:pl-12 w-full md:w-auto">
            <div className="p-3 md:p-5 bg-teal-500/10 rounded-2xl md:rounded-[1.5rem] text-teal-400 border border-teal-500/20 shadow-inner">
               <Globe size={24} className="md:w-8 md:h-8" />
            </div>
            <div>
               <p className="text-[8px] md:text-[10px] font-black text-teal-600/60 uppercase tracking-[0.2em] mb-1">خادم البيانات</p>
               <h4 className="text-sm md:text-base font-bold text-white uppercase truncate max-w-[150px] md:max-w-none tracking-tight">Enterprise.Farooq.Cloud</h4>
            </div>
         </div>
      </div>

      {/* Main Financial Indicators - Responsive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-4 md:gap-6 group hover:border-teal-200 transition-all">
          <div className="bg-teal-50 p-4 md:p-5 rounded-2xl md:rounded-3xl text-teal-600"><Wallet size={24} className="md:w-8 md:h-8" /></div>
          <div>
            <p className="text-slate-400 text-[9px] md:text-[10px] font-black uppercase tracking-widest mb-1">الخزينة IQD</p>
            <h3 className="text-lg md:text-2xl font-black text-slate-800 tracking-tight truncate">{formatCurrency(mainBoxBalance.iqd, Currency.IQD)}</h3>
          </div>
        </div>
        <div className="bg-white p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-4 md:gap-6 group hover:border-teal-200 transition-all">
          <div className="bg-emerald-50 p-4 md:p-5 rounded-2xl md:rounded-3xl text-emerald-600"><DollarSign size={24} className="md:w-8 md:h-8" /></div>
          <div>
            <p className="text-slate-400 text-[9px] md:text-[10px] font-black uppercase tracking-widest mb-1">الخزينة USD</p>
            <h3 className="text-lg md:text-2xl font-black text-slate-800 tracking-tight truncate">{formatCurrency(mainBoxBalance.usd, Currency.USD)}</h3>
          </div>
        </div>
        <div className="bg-white p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-4 md:gap-6 group hover:border-teal-200 transition-all">
          <div className="bg-amber-50 p-4 md:p-5 rounded-2xl md:rounded-3xl text-amber-600"><Euro size={24} className="md:w-8 md:h-8" /></div>
          <div>
            <p className="text-slate-400 text-[9px] md:text-[10px] font-black uppercase tracking-widest mb-1">الخزينة EUR</p>
            <h3 className="text-lg md:text-2xl font-black text-slate-800 tracking-tight truncate">{formatCurrency(mainBoxBalance.eur, Currency.EUR)}</h3>
          </div>
        </div>
        <div className="bg-white p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-4 md:gap-6 group hover:border-teal-200 transition-all">
          <div className="bg-rose-50 p-4 md:p-5 rounded-2xl md:rounded-3xl text-rose-600"><Landmark size={24} className="md:w-8 md:h-8" /></div>
          <div>
            <p className="text-slate-400 text-[9px] md:text-[10px] font-black uppercase tracking-widest mb-1">ديون السوق USD</p>
            <h3 className="text-lg md:text-2xl font-black text-slate-800 tracking-tight truncate">{formatCurrency(standing.totalDebitUsd, Currency.USD)}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 bg-white rounded-[1.5rem] md:rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
          <div className="p-6 md:p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
            <h3 className="font-black text-slate-800 flex items-center gap-3 md:gap-4 text-sm md:text-base">
               <Activity size={20} className="text-teal-600 md:w-6 md:h-6" /> 
               آخر العمليات المسجلة
            </h3>
          </div>
          <div className="overflow-x-auto">
            <div className="hidden md:block">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-50 text-slate-400 text-[11px] font-black uppercase">
                  <tr><th className="p-6">ID</th><th className="p-6">العملية</th><th className="p-6">التفاصيل</th><th className="p-6">المبلغ</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.slice(0, 8).map((tx) => (
                    <tr key={tx.id} className="hover:bg-teal-50/30 transition-colors">
                      <td className="p-6 font-mono font-bold text-slate-400 text-xs">#{tx.serial}</td>
                      <td className="p-6">
                        <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black border ${tx.type === 'RECEIPT' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                            {tx.type}
                        </span>
                      </td>
                      <td className="p-6 font-bold text-slate-700">{tx.description}</td>
                      <td className="p-6 font-black text-slate-900 text-lg">{formatCurrency(Math.abs(tx.entries[0].amount), tx.entries[0].currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-slate-100">
              {transactions.slice(0, 5).map((tx) => (
                <div key={tx.id} className="p-4 flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-black text-slate-400 font-mono">#{tx.serial}</span>
                    <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black border ${tx.type === 'RECEIPT' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                        {tx.type}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-700 line-clamp-1">{tx.description}</p>
                  <div className="flex justify-between items-end mt-1">
                    <span className="text-[10px] text-slate-400">{new Date(tx.date).toLocaleTimeString('ar-EG', {hour: '2-digit', minute: '2-digit'})}</span>
                    <span className="text-sm font-black text-slate-900">{formatCurrency(Math.abs(tx.entries[0].amount), tx.entries[0].currency)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="bg-[#020617] rounded-[1.5rem] md:rounded-[2.5rem] p-8 md:p-10 text-white shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[300px]">
           <div className="absolute top-0 right-0 w-48 md:w-64 h-48 md:h-64 bg-teal-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
           
           <div className="relative z-10">
              <h4 className="font-black text-xl md:text-2xl mb-6 md:mb-8 flex items-center gap-3">
                 <Cloud size={24} className="text-teal-400" /> البنية السحابية
              </h4>
              <div className="space-y-4 md:space-y-6">
                 <div className="flex justify-between border-b border-white/5 pb-3 md:pb-4">
                    <span className="text-teal-600/80 text-[9px] md:text-[10px] font-black uppercase">بروتوكول الأمان</span>
                    <span className="font-bold text-[10px] md:text-xs uppercase text-emerald-400">AES-256 Cloud</span>
                 </div>
                 <div className="flex justify-between border-b border-white/5 pb-3 md:pb-4">
                    <span className="text-teal-600/80 text-[9px] md:text-[10px] font-black uppercase">المزامنة</span>
                    <span className="font-bold text-[10px] md:text-xs text-teal-400">Active Live</span>
                 </div>
                 <div className="pt-4">
                    <div className="p-4 bg-white/5 rounded-2xl border border-teal-500/10">
                       <p className="text-[9px] text-slate-400 leading-relaxed italic text-center">
                          كافة العمليات محمية بسجل ترحيل مركزي لا يقبل التعديل العشوائي.
                       </p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
