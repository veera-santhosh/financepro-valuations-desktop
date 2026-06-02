export const InputField = ({ label, value, onChange, onBlur, prefix, suffix, type = "number", step = "any", min, max }: any) => {
  const numValue = Number(value);
  const hasError = (min !== undefined && numValue < min) || (max !== undefined && numValue > max);

  return (
    <div className="flex justify-between items-center py-3 border-b border-black/10">
      <label className={`text-[12px] font-semibold uppercase ${hasError ? 'text-red-600' : 'text-[#141414]'}`}>{label}</label>
      <div className="relative flex items-center">
        {prefix && <span className={`absolute left-2 font-mono text-[14px] font-bold ${hasError ? 'text-red-600' : 'text-[#141414]'}`}>{prefix}</span>}
        <input
          type={type}
          step={step}
          value={value}
          min={min}
          max={max}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className={`w-28 bg-transparent text-right font-mono text-[14px] font-bold focus:outline-none focus:bg-black/5 px-2 py-1 transition-all ${prefix ? 'pl-6' : ''} ${suffix ? 'pr-6' : ''} ${hasError ? 'text-red-600 border border-red-600 bg-red-50' : 'text-[#141414]'}`}
        />
        {suffix && <span className={`absolute right-2 font-mono text-[14px] font-bold ${hasError ? 'text-red-600' : 'text-[#141414]'}`}>{suffix}</span>}
      </div>
    </div>
  );
};

export const SectionCard = ({ title, children, className = "", noPad = false }: any) => (
  <div className={`mb-6 ${className}`}>
    {title && <span className="text-[10px] uppercase tracking-[2px] mb-5 block border-b border-[#141414] pb-1 font-bold text-[#141414]">{title}</span>}
    <div className={noPad ? "" : ""}>{children}</div>
  </div>
);

export const ResultBox = ({ label, value, highlight = false, isPositive = true }: any) => (
  <div className={`border-[2px] border-[#141414] p-5 bg-white`}>
    <div className="text-[11px] uppercase opacity-60 mb-2 font-bold text-[#141414]">{label}</div>
    <div className={`text-[32px] font-black font-mono tracking-tighter ${isPositive ? 'text-[#141414]' : 'text-red-700'}`}>
      {value}
    </div>
  </div>
);
