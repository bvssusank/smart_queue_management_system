import type { InputHTMLAttributes } from 'react';

export default function Field({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm font-medium text-charcoal">
      {label}
      <input
        {...props}
        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-charcoal placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 disabled:bg-slate-100"
      />
    </label>
  );
}
