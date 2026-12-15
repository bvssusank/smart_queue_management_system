const styles: Record<string, string> = {
  WAITING: 'bg-pastel-yellow text-amber-800',
  SERVING: 'bg-pastel-blue text-blue-800',
  COMPLETED: 'bg-pastel-green text-green-800',
  AVAILABLE: 'bg-pastel-green text-green-800',
  INACTIVE: 'bg-slate-200 text-slate-600',
  ACTIVE: 'bg-pastel-green text-green-800',
  DISABLED: 'bg-slate-200 text-slate-600',
};

const labels: Record<string, string> = {
  WAITING: 'Waiting',
  SERVING: 'Serving',
  COMPLETED: 'Completed',
  AVAILABLE: 'Available',
  INACTIVE: 'Inactive',
  ACTIVE: 'Active',
  DISABLED: 'Disabled',
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${styles[status] ?? 'bg-slate-200 text-slate-600'}`}
    >
      {labels[status] ?? status}
    </span>
  );
}
