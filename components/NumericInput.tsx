
import React from 'react';

interface NumericInputProps {
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  currency?: string;
}

const NumericInput: React.FC<NumericInputProps> = ({ value, onChange, placeholder, className, currency }) => {
  
  // وظيفة لتنسيق الرقم مع الفواصل
  const formatValue = (val: string | number) => {
    if (val === '') return '';
    const parts = val.toString().split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.join('.');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/,/g, ''); // إزالة الفواصل للحصول على الرقم الخام
    
    // السماح فقط بالأرقام ونقطة عشرية واحدة
    if (/^\d*\.?\d*$/.test(rawValue)) {
      onChange(rawValue);
    }
  };

  return (
    <div className="relative group">
      {currency && (
        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 font-black text-xl pointer-events-none group-focus-within:text-indigo-500 transition-colors">
          {currency}
        </div>
      )}
      <input
        type="text"
        inputMode="decimal"
        value={formatValue(value)}
        onChange={handleChange}
        placeholder={placeholder}
        className={`${className} text-right placeholder:text-slate-300 transition-all focus:ring-4 focus:ring-indigo-500/10`}
        autoComplete="off"
      />
    </div>
  );
};

export default NumericInput;
