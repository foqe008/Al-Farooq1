
import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ 
  isOpen, title, message, onConfirm, onCancel, 
  confirmText = 'نعم، متأكد', cancelText = 'إلغاء', type = 'danger' 
}) => {
  if (!isOpen) return null;

  const colorClasses = type === 'danger' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700';

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-100">
        <div className="p-8 text-center">
          <div className="inline-flex p-4 rounded-full bg-rose-50 mb-4">
            <AlertTriangle className="text-rose-600" size={32} />
          </div>
          <h3 className="text-xl font-black text-slate-800 mb-2">{title}</h3>
          <p className="text-slate-500 font-bold text-sm leading-relaxed">{message}</p>
        </div>
        <div className="p-6 bg-slate-50 flex gap-3">
          <button onClick={onConfirm} className={`flex-1 py-4 rounded-2xl text-white font-black transition-all active:scale-95 ${colorClasses}`}>
            {confirmText}
          </button>
          <button onClick={onCancel} className="flex-1 py-4 rounded-2xl bg-white border border-slate-200 text-slate-500 font-bold hover:bg-slate-100 transition-all">
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
