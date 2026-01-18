
import React, { useState } from 'react';
import { ShieldCheck, Lock, User, Terminal } from 'lucide-react';

interface LoginProps {
  onLogin: (username: string, password: string) => void;
  error?: string;
  logo: string;
}

const Login: React.FC<LoginProps> = ({ onLogin, error, logo }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setTimeout(() => {
      onLogin(username, password);
      setIsVerifying(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Security Pattern Background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#2dd4bf 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
      
      <div className="max-w-md w-full relative z-10">
        <div className="bg-[#0f172a] rounded-[2.5rem] shadow-[0_0_100px_rgba(45,212,191,0.1)] border border-teal-500/10 overflow-hidden animate-in fade-in zoom-in-95 duration-700">
          <div className="p-12 text-center bg-gradient-to-b from-teal-500/10 to-transparent border-b border-white/5">
            <div className="mb-8">
               <img src={logo} className="w-48 mx-auto" alt="Al-Farooq Logo" />
            </div>
            <h2 className="text-3xl font-black text-white tracking-tighter mb-1 uppercase">AL-FAROOQ</h2>
            <p className="text-[10px] text-teal-400 font-bold uppercase tracking-[0.3em]">Cloud Financial Network</p>
          </div>

          <form onSubmit={handleSubmit} className="p-12 space-y-6">
            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 p-4 rounded-2xl text-[11px] font-black text-center animate-in shake duration-300">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="relative group">
                <User className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-teal-500 transition-colors" size={20} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-900/50 border border-white/5 rounded-2xl pr-14 pl-6 py-5 outline-none focus:border-teal-500 font-bold text-slate-200 transition-all placeholder:text-slate-700"
                  placeholder="اسم المستخدم"
                  required
                />
              </div>

              <div className="relative group">
                <Lock className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-teal-500 transition-colors" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-900/50 border border-white/5 rounded-2xl pr-14 pl-6 py-5 outline-none focus:border-teal-500 font-bold text-slate-200 transition-all placeholder:text-slate-700"
                  placeholder="كلمة المرور"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white py-5 rounded-2xl font-black text-sm shadow-2xl shadow-teal-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isVerifying ? (
                <Terminal size={20} className="animate-pulse" />
              ) : (
                <ShieldCheck size={20} />
              )}
              {isVerifying ? 'جاري التحقق...' : 'دخول للنظام الآمن'}
            </button>
          </form>

          <div className="px-12 pb-10 text-center">
            <div className="flex items-center gap-4 mb-4">
               <div className="h-px bg-white/5 flex-1" />
               <span className="text-[8px] text-slate-600 font-black uppercase tracking-widest">Digital ID Verification</span>
               <div className="h-px bg-white/5 flex-1" />
            </div>
            <p className="text-[9px] text-slate-500 font-medium">
              نظام الفاروق المحاسبي &copy; 2024-2025 <br/> 
              إصدار المؤسسات - الفئة السحابية
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
