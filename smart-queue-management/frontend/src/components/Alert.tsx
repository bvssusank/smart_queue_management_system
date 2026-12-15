import type { ReactNode } from 'react';

const styles = {
  error: 'bg-red-50 text-red-800 ring-red-200',
  success: 'bg-pastel-green text-green-900 ring-green-200',
  info: 'bg-pastel-blue text-blue-900 ring-blue-200',
  warning: 'bg-pastel-yellow text-amber-900 ring-amber-200',
};

export default function Alert({
  kind = 'error',
  children,
}: {
  kind?: keyof typeof styles;
  children: ReactNode;
}) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`rounded-xl px-4 py-3 text-sm ring-1 ${styles[kind]}`}>
      {children}
    </div>
  );
}
