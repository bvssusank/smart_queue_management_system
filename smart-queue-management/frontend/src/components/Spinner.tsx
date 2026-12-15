import { Loader2 } from 'lucide-react';

export default function Spinner({ full = false, label = 'Loading…' }: { full?: boolean; label?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-slate-500 ${full ? 'min-h-screen' : 'py-12'}`}>
      <Loader2 className="h-5 w-5 animate-spin" />
      <span>{label}</span>
    </div>
  );
}
