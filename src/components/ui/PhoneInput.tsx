interface PhoneInputProps {
  countryCode: string;
  phone: string;
  onCountryCodeChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  countryCodeAriaLabel?: string;
  phoneId?: string;
}

export function PhoneInput({
  countryCode,
  phone,
  onCountryCodeChange,
  onPhoneChange,
  placeholder = '50 123 4567',
  required = false,
  countryCodeAriaLabel = 'Country code',
  phoneId,
}: PhoneInputProps) {
  return (
    <div className="flex items-stretch w-full min-w-0 h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B2C] focus-within:border-[#10243A] dark:focus-within:border-[#C6A36A] focus-within:ring-2 focus-within:ring-[#C6A36A]/40 transition-colors overflow-hidden">
      <input
        type="text"
        value={countryCode}
        onChange={(e) => onCountryCodeChange(e.target.value)}
        aria-label={countryCodeAriaLabel}
        dir="ltr"
        className="w-[74px] shrink-0 h-full px-2 bg-slate-50 dark:bg-[#112236] border-e border-slate-200 dark:border-slate-700 text-sm font-mono tabular-nums text-center text-[#10243A] dark:text-[#C6A36A] focus:outline-none"
      />
      <input
        id={phoneId}
        type="tel"
        required={required}
        value={phone}
        onChange={(e) => onPhoneChange(e.target.value)}
        placeholder={placeholder}
        dir="ltr"
        className="flex-1 min-w-0 h-full px-3 bg-transparent text-sm font-mono tabular-nums text-[#252B31] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
      />
    </div>
  );
}
