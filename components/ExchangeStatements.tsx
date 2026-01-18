
import React, { useState, useMemo } from 'react';
import { Transaction, Currency, Account, TransactionType, User } from '../types';
import { Search, Calendar, RefreshCcw, ArrowLeftRight, Trash2, History, Clock, User as UserIcon, FileDown, TrendingUp, TrendingDown, DollarSign, Wallet, Euro } from 'lucide-react';
import ConfirmModal from './ConfirmModal';

interface ExchangeStatementsProps {
  transactions: Transaction[];
  accounts: Account[];
  deleteTransaction: (id: string) => void;
  users: User[];
}

const ExchangeStatements: React.FC<ExchangeStatementsProps> = ({ transactions, accounts, deleteTransaction, users }) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [fromDate, setFromDate] = useState(todayStr);
  const [toDate, setToDate] = useState(todayStr);
  const [searchTerm, setSearchTerm] = useState('');

  // حالة حذف عملية الصيرفة
  const [txToDeleteId, setTxToDeleteId] = useState<string | null>(null);

  const processedData = useMemo(() => {
    const startTimestamp = new Date(fromDate + 'T00:00:00').getTime();
    const endTimestamp = new Date(toDate + 'T23:59:59').getTime();

    const history = transactions
      .filter(tx => tx.type === TransactionType.EXCHANGE)
      .filter(tx => tx.date >= startTimestamp && tx.date <= endTimestamp)
      .map(tx => {
        const isCustomerMode = tx.entries.length > 2;
        const mainEntries = isCustomerMode 
          ? tx.entries.filter(e => e.accountId !== 'main-box')
          : tx.entries;
          
        const sellEntry = mainEntries.find(e => e.amount < 0);
        const buyEntry = mainEntries.find(e => e.amount > 0);
        
        const accountId = isCustomerMode ? mainEntries[0]?.accountId : 'main-box';
        const accountName = accounts.find(a => a.id === accountId)?.name || 'غير معروف';
        const createdByName = users.find(u => u.id === tx.createdByUserId)?.fullName || 'نظام';

        const sellAmt = Math.abs(sellEntry?.amount || 0);
        const buyAmt = Math.abs(buyEntry?.amount || 0);
        
        let effectiveRate = 0;
        if (sellAmt > 0 && buyAmt > 0) {
          effectiveRate = sellEntry?.currency === Currency.IQD ? sellAmt / buyAmt : buyAmt / sellAmt;
        }

        return {
          id: tx.id,
          serial: tx.serial,
          date: tx.date,
          accountName,
          isDirect: !isCustomerMode,
          sellAmount: sellAmt,
          sellCurrency: sellEntry?.currency || Currency.IQD,
          buyAmount: buyAmt,
          buyCurrency: buyEntry?.currency || Currency.USD,
          effectiveRate,
          description: tx.description,
          createdByName
        };
      })
      .filter(item => {
        if (!searchTerm.trim()) return true;
        const term = searchTerm.toLowerCase();
        return item.accountName.toLowerCase().includes(term) || item.serial.toString().includes(term);
      })
      .sort((a, b) => b.date - a.date);

    const totals = history.reduce((acc, curr) => {
      if (curr.sellCurrency === Currency.IQD) acc.soldIqd += curr.sellAmount;
      else if (curr.sellCurrency === Currency.USD) acc.soldUsd += curr.sellAmount;
      else acc.soldEur += curr.sellAmount;
      
      if (curr.buyCurrency === Currency.IQD) acc.boughtIqd += curr.buyAmount;
      else if (curr.buyCurrency === Currency.USD) acc.boughtUsd += curr.buyAmount;
      else acc.boughtEur += curr.buyAmount;
      
      return acc;
    }, { soldIqd: 0, soldUsd: 0, soldEur: 0, boughtIqd: 0, boughtUsd: 0, boughtEur: 0 });

    return { history, totals };
  }, [transactions, accounts, users, fromDate, toDate, searchTerm]);

  const confirmDelete = () => {
    if (txToDeleteId) {
      deleteTransaction(txToDeleteId);
      setTxToDeleteId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* نافذة تأكيد حذف عملية الصيرفة */}
      <ConfirmModal 
        isOpen={!!txToDeleteId}
        title="حذف عملية صيرفة"
        message="هل أنت متأكد من رغبتك في حذف عملية تصريف العملات هذه؟ سيتم استرجاع المبالغ إلى أرصدة الحسابات والصندوق كما كانت قبل العملية."
        onConfirm={confirmDelete}
        onCancel={() => setTxToDeleteId(null)}
        confirmText="تأكيد الحذف"
        cancelText="إلغاء"
        type="danger"
      />

      {/* Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 no-print">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl"><Wallet size={24} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase">مبيعات IQD</p>
            <h4 className="text-xl font-black text-slate-800">{processedData.totals.soldIqd.toLocaleString()}</h4>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><DollarSign size={24} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase">مشتريات USD</p>
            <h4 className="text-xl font-black text-slate-800">{processedData.totals.boughtUsd.toLocaleString()}</h4>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl"><Euro size={24} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase">مشتريات EUR</p>
            <h4 className="text-xl font-black text-slate-800">{processedData.totals.boughtEur.toLocaleString()}</h4>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100 flex flex-col gap-6 no-print">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400">من تاريخ</label>
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-full border p-3 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400">إلى تاريخ</label>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-full border p-3 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="md:col-span-2 space-y-2">
            <label className="text-xs font-bold text-slate-400">بحث سريع</label>
            <input type="text" placeholder="اسم الحساب أو رقم العملية..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full border p-3 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
        <div className="flex justify-end pt-4 border-t border-slate-50">
           <button onClick={() => window.print()} className="bg-indigo-900 text-white px-8 py-3 rounded-2xl font-black shadow-lg flex items-center gap-2">
              <FileDown size={20} /> طباعة التقرير
           </button>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-50 text-slate-400 text-[11px] font-black uppercase">
              <tr>
                <th className="p-5">#</th>
                <th className="p-5">الحساب</th>
                <th className="p-5 text-rose-600">المباع</th>
                <th className="p-5 text-center">سعر الصرف</th>
                <th className="p-5 text-emerald-600">المشترى</th>
                <th className="p-5">البيان</th>
                <th className="p-5 no-print">خيارات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {processedData.history.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="p-5 font-mono font-bold text-slate-400">{item.serial}</td>
                  <td className="p-5 font-black text-slate-800">{item.accountName} {item.isDirect && <span className="text-[9px] bg-amber-50 text-amber-600 p-1 rounded">داخلي</span>}</td>
                  <td className="p-5 font-mono font-black text-rose-600">{item.sellAmount.toLocaleString()} {item.sellCurrency}</td>
                  <td className="p-5 text-center font-bold text-slate-400">{item.effectiveRate.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                  <td className="p-5 font-mono font-black text-emerald-600">{item.buyAmount.toLocaleString()} {item.buyCurrency}</td>
                  <td className="p-5 font-bold text-slate-500">{item.description}</td>
                  <td className="p-5 no-print text-center">
                     <button onClick={() => setTxToDeleteId(item.id)} className="p-2 text-slate-300 hover:text-rose-600 opacity-0 group-hover:opacity-100"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ExchangeStatements;
