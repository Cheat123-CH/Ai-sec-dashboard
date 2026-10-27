import { ChevronDown } from 'lucide-react';

interface SelectFilterProps {
  label: string;
  options: string[];
}

export default function SelectFilter({ label, options }: SelectFilterProps) {
  return (
    <div className="relative">
      <select
        defaultValue=""
        className="appearance-none rounded-lg border border-navy-200 bg-white py-2 pl-3 pr-9 text-sm text-navy-700 transition-colors hover:border-navy-300 focus:border-aisec-400 focus:outline-none focus:ring-2 focus:ring-aisec-100"
      >
        <option value="">{label}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-navy-400" size={16} />
    </div>
  );
}
