import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDownToLine, ArrowUpFromLine, Landmark, Send, UserPlus, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Alert from '../../components/Alert';
import Field from '../../components/Field';
import Modal from '../../components/Modal';
import Spinner from '../../components/Spinner';
import { customerApi } from '../../services/api';
import type { BankService } from '../../types';
import { errorMessage } from '../../utils/format';

const ICONS: Record<string, LucideIcon> = {
  AO: UserPlus,
  BI: Wallet,
  CD: ArrowDownToLine,
  CW: ArrowUpFromLine,
  FT: Send,
};
const TONES = ['bg-pastel-yellow', 'bg-pastel-blue', 'bg-pastel-green', 'bg-pastel-peach', 'bg-pastel-blue'];

export default function SelectService() {
  const navigate = useNavigate();
  const [services, setServices] = useState<BankService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<BankService | null>(null);
  const [amount, setAmount] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([customerApi.services(), customerApi.currentToken()])
      .then(([list, token]) => {
        if (cancelled) return;
        if (token && token.status !== 'COMPLETED') {
          navigate('/customer/token', { replace: true });
          return;
        }
        setServices(list);
        setLoading(false);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(errorMessage(e));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  function open(service: BankService) {
    setSelected(service);
    setAmount('');
    setFormError('');
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selected || submitting) return;
    let value: number | null = null;
    if (selected.requiresAmount) {
      value = Number(amount);
      if (!amount.trim() || !Number.isFinite(value) || value <= 0) {
        setFormError('Enter an amount greater than zero.');
        return;
      }
    }
    setSubmitting(true);
    setFormError('');
    try {
      await customerApi.createToken(selected.id, value);
      navigate('/customer/token');
    } catch (err) {
      setFormError(errorMessage(err));
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold">What do you need today?</h1>
      <p className="mt-1 text-slate-600">Pick a service to get your queue token.</p>
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s, i) => {
          const Icon = ICONS[s.code] ?? Landmark;
          return (
            <button
              key={s.id}
              onClick={() => open(s)}
              className="card text-left transition hover:ring-2 hover:ring-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${TONES[i % TONES.length]}`}>
                <Icon className="h-6 w-6 text-charcoal" />
              </span>
              <p className="mt-3 text-lg font-semibold">{s.name}</p>
              <p className="mt-1 text-sm text-slate-600">{s.description}</p>
              <p className="mt-3 text-xs text-slate-500">
                {s.requiresAmount ? 'Service time depends on the amount' : `Usually about ${s.baseMinutes} min`}
              </p>
            </button>
          );
        })}
      </div>

      {selected && (
        <Modal title={selected.name} onClose={() => !submitting && setSelected(null)}>
          <form onSubmit={onSubmit} className="space-y-4">
            {formError && <Alert>{formError}</Alert>}
            {selected.requiresAmount ? (
              <>
                <Field
                  label={`Amount to ${selected.code === 'CD' ? 'deposit' : 'withdraw'} (₹)`}
                  type="number"
                  inputMode="decimal"
                  min="1"
                  step="0.01"
                  autoFocus
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                <p className="text-xs text-slate-500">
                  This is only used to estimate your service time. No money is moved by this app.
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-600">Get a token for {selected.name.toLowerCase()}?</p>
            )}
            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                {submitting ? 'Getting token…' : 'Get token'}
              </button>
              <button type="button" className="btn-secondary" disabled={submitting} onClick={() => setSelected(null)}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
