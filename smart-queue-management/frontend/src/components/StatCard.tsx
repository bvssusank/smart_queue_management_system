const tones = {
  yellow: 'bg-pastel-yellow',
  blue: 'bg-pastel-blue',
  green: 'bg-pastel-green',
  peach: 'bg-pastel-peach',
};

export default function StatCard({
  label,
  value,
  tone = 'peach',
}: {
  label: string;
  value: string | number;
  tone?: keyof typeof tones;
}) {
  return (
    <div className={`rounded-2xl p-4 ${tones[tone]}`}>
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-1 text-3xl font-bold text-charcoal">{value}</p>
    </div>
  );
}
