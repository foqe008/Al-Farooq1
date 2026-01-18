
import React, { useState, useEffect, useCallback } from 'react';
import { 
  LayoutDashboard, Users, ArrowDownCircle, RefreshCcw, 
  ArrowLeftRight, FileText, ShieldCheck, LogOut, Server, Globe, X, TrendingUp, Landmark, Menu,
  Cpu, MessageSquare, Bot
} from 'lucide-react';

// Firebase Modular SDK imports
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, set, onValue } from 'firebase/database';
import { getAnalytics } from 'firebase/analytics';

// @google/genai import for financial AI advisor
import { GoogleGenAI } from "@google/genai";

import { Account, Transaction, Currency, TransactionType, AccountBalance, AccountCategory, User, JournalEntry, ExchangeRateConfig } from './types';
import Dashboard from './components/Dashboard';
import Accounts from './components/Accounts';
import CashOperations from './components/CashOperations';
import Exchange from './components/Exchange';
import Transfer from './components/Transfer';
import Statements from './components/Statements';
import ProfitLoss from './components/ProfitLoss';
import Login from './components/Login';
import UserManagement from './components/UserManagement';
import Settings from './components/Settings';

const firebaseConfig = {
  apiKey: "AIzaSyBiuAXdOdSOdJKpmGayW_O5eKiQmrLMX2w",
  authDomain: "al-farooq-accounting.firebaseapp.com",
  databaseURL: "https://al-farooq-accounting-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "al-farooq-accounting",
  storageBucket: "al-farooq-accounting.firebasestorage.app",
  messagingSenderId: "890569758653",
  appId: "1:890569758653:web:ff08c089c4f66c849624d4",
  measurementId: "G-EN4TZBWF2G"
};

// Initialize Firebase
const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getDatabase(firebaseApp);
const analytics = typeof window !== 'undefined' ? getAnalytics(firebaseApp) : null;

const MAIN_BOX_ID = 'main-box';
const EQUITY_ACCOUNT_ID = 'opening-equity';

// Gemini Advisor Component for intelligent financial analysis
const GeminiAdvisor: React.FC<{
  accounts: Account[];
  transactions: Transaction[];
  calculateBalances: (id: string) => AccountBalance;
}> = ({ accounts, transactions, calculateBalances }) => {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleQuery = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setResponse('');
    try {
      // Create new instance per request to ensure latest API key context
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const summary = accounts.map(a => {
        const b = calculateBalances(a.id);
        return `${a.name} (${a.category}): IQD ${b.iqd}, USD ${b.usd}`;
      }).join('\n');

      const recentTxs = transactions.slice(0, 15).map(t => 
        `${new Date(t.date).toLocaleDateString()}: ${t.description} (${t.type})`
      ).join('\n');

      const systemInstruction = `You are a professional financial AI advisor for "Al-Farooq Cloud" accounting system. 
      Analyze the provided financial data and answer user queries in Arabic. Be concise and professional.
      Current Balances Summary:\n${summary}\n\nRecent Activity:\n${recentTxs}`;

      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { systemInstruction }
      });
      
      setResponse(result.text || 'لم يتم استلام رد من النظام.');
    } catch (e) {
      setResponse('حدث خطأ أثناء تحليل البيانات: ' + (e as Error).message);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-[#020617] rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-teal-500/10 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 bg-teal-500/20 rounded-2xl border border-teal-500/30 text-teal-400">
              <Bot size={32} className="animate-pulse" />
            </div>
            <div>
              <h2 className="text-3xl font-black tracking-tight">مستشار الفاروق الذكي</h2>
              <p className="text-[10px] text-teal-500 font-black uppercase tracking-[0.3em]">AI-Powered Financial Intelligence</p>
            </div>
          </div>

          <div className="space-y-4">
            <textarea 
              value={prompt} 
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="مثال: هل هناك مخاطر مالية حالية؟ أو قم بتحليل أرباح الشهر الماضي..."
              className="w-full h-40 bg-white/5 border border-white/10 rounded-3xl p-6 outline-none focus:border-teal-500 font-bold text-teal-50 text-lg transition-all placeholder:text-slate-600 shadow-inner"
            />
            <button 
              onClick={handleQuery}
              disabled={loading}
              className="w-full bg-teal-600 hover:bg-teal-500 text-white py-6 rounded-3xl font-black text-xl shadow-2xl shadow-teal-900/40 transition-all flex items-center justify-center gap-4 disabled:opacity-50"
            >
              {loading ? <Cpu className="animate-spin" /> : <MessageSquare />}
              {loading ? 'جاري تحليل البيانات السحابية...' : 'بدء التحليل الذكي الآن'}
            </button>
          </div>
        </div>
      </div>

      {response && (
        <div className="bg-white rounded-[2.5rem] p-10 border border-teal-100 shadow-xl animate-in zoom-in-95 duration-300">
          <div className="flex items-center gap-3 mb-6 text-teal-600">
            <TrendingUp size={24} />
            <h3 className="font-black text-xl">نتائج التحليل</h3>
          </div>
          <div className="prose prose-teal max-w-none text-slate-700 font-bold leading-relaxed whitespace-pre-wrap">
            {response}
          </div>
          <div className="mt-8 pt-6 border-t border-slate-50 flex justify-between items-center">
             <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Analysis provided by Gemini 3 Flash</span>
             <div className="flex gap-2">
                <div className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
                <span className="text-[10px] text-teal-600 font-bold">Secure AI Processing</span>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [nextSerial, setNextSerial] = useState(1);
  const [isBooting, setIsBooting] = useState(true);
  const [rates, setRates] = useState<ExchangeRateConfig>({ usdBuy: 1500, usdSell: 1510, eurBuy: 1600, eurSell: 1615 });
  
  const syncToCloud = useCallback((data: any) => {
    const dbRef = ref(db, 'accounting_system');
    set(dbRef, data);
  }, []);

  useEffect(() => {
    const dbRef = ref(db, 'accounting_system');
    const unsubscribe = onValue(dbRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setAccounts(data.accounts || []);
        setTransactions(data.transactions || []);
        setUsers(data.users || []);
        setNextSerial(data.nextSerial || 1);
        setRates(data.rates || { usdBuy: 1500, usdSell: 1510, eurBuy: 1600, eurSell: 1615 });
      } else {
        const admin: User = { id: 'admin-0', username: 'ADMIN', password: 'ADMIN', fullName: 'المدير العام', role: 'ADMIN' };
        const box: Account = { id: MAIN_BOX_ID, name: 'الصندوق الرئيسي', type: 'MAIN_BOX', category: 'CUSTOMER', createdAt: Date.now() };
        const equity: Account = { id: EQUITY_ACCOUNT_ID, name: 'رأس المال / أرصدة افتتاحية', type: 'SYSTEM', category: 'EQUITY', createdAt: Date.now() };
        const init = { accounts: [box, equity], transactions: [], users: [admin], nextSerial: 1, rates: { usdBuy: 1500, usdSell: 1510, eurBuy: 1600, eurSell: 1615 } };
        syncToCloud(init);
      }
      setIsBooting(false);
    });

    const auth = localStorage.getItem('AL_FAROOQ_AUTH');
    if (auth) setCurrentUser(JSON.parse(auth));

    return () => unsubscribe();
  }, [syncToCloud]);

  const addTransaction = (type: TransactionType, entries: Omit<JournalEntry, 'id' | 'transactionId' | 'date'>[], description: string) => {
    if (!currentUser) return;
    const txId = `TX-${Date.now()}`;
    const newTx: Transaction = {
      id: txId,
      serial: nextSerial,
      type,
      date: Date.now(),
      description,
      entries: entries.map((e, i) => ({ ...e, id: `${txId}-E${i}`, transactionId: txId, date: Date.now() })),
      createdByUserId: currentUser.id
    };
    const updatedTxs = [newTx, ...transactions];
    const updatedSerial = nextSerial + 1;
    syncToCloud({ accounts, transactions: updatedTxs, users, nextSerial: updatedSerial, rates });
  };

  const calculateBalances = (id: string): AccountBalance => {
    let iqd = 0, usd = 0, eur = 0;
    transactions.forEach(tx => tx.entries.forEach(e => {
      if (e.accountId === id) {
        if (e.currency === Currency.IQD) iqd += e.amount;
        else if (e.currency === Currency.USD) usd += e.amount;
        else if (e.currency === Currency.EUR) eur += e.amount;
      }
    }));
    return { iqd, usd, eur };
  };

  const addAccountWithBalance = (n: string, i: number, u: number, e: number, c: AccountCategory) => {
    const accId = `ACC-${Date.now()}`;
    const newAccount: Account = { id: accId, name: n, type: 'CUSTOMER', category: c, createdAt: Date.now() };
    const updatedAccounts = [...accounts, newAccount];
    
    let entries: Omit<JournalEntry, 'id' | 'transactionId' | 'date'>[] = [];
    if (i !== 0) {
      entries.push({ accountId: accId, currency: Currency.IQD, amount: i, description: 'رصيد افتتاحي (دينار)' });
      entries.push({ accountId: EQUITY_ACCOUNT_ID, currency: Currency.IQD, amount: -i, description: `رصيد افتتاح للعميل: ${n}` });
    }
    if (u !== 0) {
      entries.push({ accountId: accId, currency: Currency.USD, amount: u, description: 'رصيد افتتاحي (دولار)' });
      entries.push({ accountId: EQUITY_ACCOUNT_ID, currency: Currency.USD, amount: -u, description: `رصيد افتتاح للعميل: ${n}` });
    }
    if (e !== 0) {
      entries.push({ accountId: accId, currency: Currency.EUR, amount: e, description: 'رصيد افتتاحي (يورو)' });
      entries.push({ accountId: EQUITY_ACCOUNT_ID, currency: Currency.EUR, amount: -e, description: `رصيد افتتاح للعميل: ${n}` });
    }

    if (entries.length > 0) {
      const txId = `TX-${Date.now()}`;
      const newTx: Transaction = {
        id: txId,
        serial: nextSerial,
        type: TransactionType.INITIAL,
        date: Date.now(),
        description: `فتح حساب جديد: ${n}`,
        entries: entries.map((e, i) => ({ ...e, id: `${txId}-E${i}`, transactionId: txId, date: Date.now() })),
        createdByUserId: currentUser?.id || 'admin-0'
      };
      syncToCloud({ accounts: updatedAccounts, transactions: [newTx, ...transactions], users, nextSerial: nextSerial + 1, rates });
    } else {
      syncToCloud({ accounts: updatedAccounts, transactions, users, nextSerial, rates });
    }
  };

  const navItems = [
    { id: 'dashboard', name: 'الرئيسية', icon: LayoutDashboard },
    { id: 'ai-advisor', name: 'المساعد الذكي', icon: Globe },
    { id: 'accounts', name: 'الحسابات', icon: Users },
    { id: 'cash-ops', name: 'نقدية', icon: ArrowDownCircle },
    { id: 'exchange', name: 'صيرفة', icon: RefreshCcw },
    { id: 'transfer', name: 'مقاصة', icon: ArrowLeftRight },
    { id: 'statements', name: 'كشوفات', icon: FileText },
    { id: 'profits', name: 'الخلاصة', icon: TrendingUp },
    ...(currentUser?.role === 'ADMIN' ? [
      { id: 'settings', name: 'إعدادات', icon: Landmark },
      { id: 'users', name: 'موظفين', icon: ShieldCheck }
    ] : []),
  ];

  if (isBooting) return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center text-white">
      <div className="relative mb-8">
         <img src="logo.png" className="w-48 h-auto animate-pulse" alt="Al-Farooq Logo" />
      </div>
      <div className="flex flex-col items-center gap-2">
         <h1 className="text-xl font-black tracking-widest text-teal-400">AL-FAROOQ CLOUD</h1>
         <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-ping" />
            <p className="text-[10px] text-teal-600/60 uppercase font-black">Connecting to Secure Server...</p>
         </div>
      </div>
    </div>
  );

  if (!currentUser) return <Login onLogin={(u, p) => {
    const user = users.find(us => us.username.toUpperCase() === u.toUpperCase() && us.password === p);
    if (user) { 
      setCurrentUser(user); 
      localStorage.setItem('AL_FAROOQ_AUTH', JSON.stringify(user)); 
    } else {
      alert('خطأ في اسم المستخدم أو كلمة المرور');
    }
  }} logo="logo.png" />;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col overflow-hidden text-right" dir="rtl">
      {/* الترويسة العلوية */}
      <div className="bg-[#020617] text-white h-16 flex items-center justify-between px-4 md:px-8 border-b border-teal-500/10 relative z-[60]">
        <div className="flex items-center gap-4">
           <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden p-2 hover:bg-white/10 rounded-xl transition-all">
              <Menu size={24} />
           </button>
           <div className="flex items-center gap-3">
              <img src="logo.png" className="h-10 w-auto hidden sm:block" alt="Logo" />
              <h1 className="text-xl font-black italic tracking-tighter text-teal-400">AL-FAROOQ</h1>
           </div>
        </div>
        
        <div className="flex items-center gap-3 md:gap-6">
          <div className="hidden lg:flex items-center gap-2 text-left ml-4">
             <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/5 border border-emerald-500/20">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Live Sync</span>
             </div>
          </div>
          <div className="text-left border-r border-white/10 pr-4">
             <p className="text-[8px] font-black text-slate-500 leading-none uppercase">{currentUser.role}</p>
             <p className="text-xs font-bold leading-tight">{currentUser.fullName}</p>
          </div>
          <button onClick={() => { setCurrentUser(null); localStorage.removeItem('AL_FAROOQ_AUTH'); }} className="p-2 bg-rose-500/10 rounded-xl text-rose-400 hover:bg-rose-500 hover:text-white transition-all">
            <LogOut size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        {isSidebarOpen && (
          <div className="fixed inset-0 bg-black/60 z-[70] md:hidden backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
        )}

        <aside className={`fixed inset-y-0 right-0 w-72 bg-[#020617] text-slate-400 flex flex-col p-6 gap-2 border-l border-teal-500/10 z-[80] transition-transform duration-300 transform md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex justify-between items-center mb-10 md:hidden">
            <span className="text-teal-400 font-black">القائمة الرئيسية</span>
            <button onClick={() => setIsSidebarOpen(false)}><X size={24}/></button>
          </div>
          
          <div className="hidden md:block mb-12 text-center">
            <img src="logo.png" className="w-40 mx-auto mb-2" alt="Al-Farooq" />
            <div className="h-[2px] w-12 bg-teal-500 mx-auto rounded-full" />
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto custom-scrollbar">
            {navItems.map(tab => (
              <button 
                key={tab.id} 
                onClick={() => { setActiveTab(tab.id); setIsSidebarOpen(false); }} 
                className={`w-full flex items-center gap-4 p-4 rounded-2xl text-sm font-black transition-all group ${activeTab === tab.id ? 'bg-teal-600 text-white shadow-xl shadow-teal-600/20' : 'hover:bg-white/5 hover:text-white'}`}
              >
                <tab.icon size={20} className={activeTab === tab.id ? 'text-white' : 'text-slate-500 group-hover:text-teal-400'} /> {tab.name}
              </button>
            ))}
          </div>

          <div className="mt-auto pt-6 border-t border-white/5">
             <div className="bg-teal-500/5 p-4 rounded-2xl border border-teal-500/10 text-center">
                <p className="text-[10px] text-teal-600 font-bold mb-1">الخادم السحابي</p>
                <p className="text-[10px] font-black text-white uppercase tracking-widest">CONNECTED & SECURED</p>
             </div>
          </div>
        </aside>

        <main className="flex-1 overflow-auto bg-slate-50 pb-24 md:pb-10 p-4 md:p-10 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'dashboard' && <Dashboard mainBoxBalance={calculateBalances(MAIN_BOX_ID)} transactions={transactions} accounts={accounts} calculateBalances={calculateBalances} rates={rates} />}
            {activeTab === 'ai-advisor' && <GeminiAdvisor accounts={accounts} transactions={transactions} calculateBalances={calculateBalances} />}
            {activeTab === 'accounts' && <Accounts accounts={accounts} addAccount={addAccountWithBalance} deleteAccount={(id) => {
              const updated = accounts.filter(a => a.id !== id);
              syncToCloud({ accounts: updated, transactions, users, nextSerial, rates });
            }} calculateBalances={calculateBalances} />}
            {activeTab === 'cash-ops' && <CashOperations accounts={accounts} addTransaction={addTransaction} mainBoxId={MAIN_BOX_ID} calculateBalances={calculateBalances} />}
            {activeTab === 'exchange' && <Exchange accounts={accounts} addTransaction={addTransaction} mainBoxId={MAIN_BOX_ID} currentRates={rates} />}
            {activeTab === 'transfer' && <Transfer accounts={accounts} addTransaction={addTransaction} />}
            {activeTab === 'statements' && <Statements accounts={accounts} transactions={transactions} calculateBalances={calculateBalances} users={users} deleteTransaction={(id) => {
              const updated = transactions.filter(t => t.id !== id);
              syncToCloud({ accounts, transactions: updated, users, nextSerial, rates });
            }} updateTransaction={(id, fields) => {
              const updated = transactions.map(t => t.id === id ? { ...t, ...fields } : t);
              syncToCloud({ accounts, transactions: updated, users, nextSerial, rates });
            }} />}
            {activeTab === 'profits' && <ProfitLoss accounts={accounts} calculateBalances={calculateBalances} />}
            {activeTab === 'settings' && <Settings rates={rates} onUpdateRates={(r) => { setRates(r); syncToCloud({ accounts, transactions, users, nextSerial, rates: r }); }} addTransaction={addTransaction} mainBoxId={MAIN_BOX_ID} />}
            {activeTab === 'users' && <UserManagement users={users} currentUserId={currentUser.id} onAddUser={(u) => {
              const updated = [...users, { ...u, id: `U-${Date.now()}` }];
              syncToCloud({ accounts, transactions, users: updated, nextSerial, rates });
            }} onUpdateUser={(id, updates) => {
              const updated = users.map(u => u.id === id ? { ...u, ...updates } : u);
              syncToCloud({ accounts, transactions, users: updated, nextSerial, rates });
            }} onDeleteUser={(id) => {
              const updated = users.filter(u => u.id !== id);
              syncToCloud({ accounts, transactions, users: updated, nextSerial, rates });
            }} />}
          </div>
        </main>

        <nav className="fixed bottom-0 inset-x-0 h-18 bg-white border-t border-slate-200 flex md:hidden items-center justify-around px-2 py-3 z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
          {[
            { id: 'dashboard', name: 'الرئيسية', icon: LayoutDashboard },
            { id: 'ai-advisor', name: 'الذكاء', icon: Globe },
            { id: 'cash-ops', name: 'سندات', icon: ArrowDownCircle },
            { id: 'accounts', name: 'حسابات', icon: Users },
            { id: 'statements', name: 'كشوفات', icon: FileText },
          ].map(item => (
            <button 
              key={item.id} 
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 transition-all ${activeTab === item.id ? 'text-teal-600' : 'text-slate-400'}`}
            >
              <div className={`p-1.5 rounded-xl ${activeTab === item.id ? 'bg-teal-50' : ''}`}>
                <item.icon size={20} />
              </div>
              <span className="text-[10px] font-black tracking-tighter">{item.name}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default App;
