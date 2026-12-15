import { Link } from 'react-router-dom';
import { Clock, Landmark, ShieldCheck, Ticket, Users } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-brand text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-4">
          <Landmark className="h-6 w-6" />
          <span className="text-lg font-bold">Smart Queue</span>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-6">
          <h1 className="max-w-2xl text-3xl font-bold sm:text-4xl">Skip the standing line. Take a digital token.</h1>
          <p className="mt-3 max-w-xl text-white/90">
            Choose your banking service, get a token, and watch your place in the queue from your phone.
          </p>
        </div>
      </header>

      <main className="mx-auto -mt-6 max-w-6xl px-4 pb-12">
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="card">
            <Users className="h-8 w-8 text-brand" />
            <h2 className="mt-3 text-xl font-semibold">Customer</h2>
            <p className="mt-1 text-sm text-slate-600">Get a token and see how long you will wait.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/customer/login" className="btn-primary">Customer login</Link>
              <Link to="/customer/register" className="btn-secondary">Create account</Link>
            </div>
          </section>
          <section className="card">
            <ShieldCheck className="h-8 w-8 text-brand" />
            <h2 className="mt-3 text-xl font-semibold">Staff and admin</h2>
            <p className="mt-1 text-sm text-slate-600">Serve customers at your counter or manage the branch.</p>
            <div className="mt-4">
              <Link to="/staff/login" className="btn-primary">Staff / Admin login</Link>
            </div>
          </section>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-pastel-yellow p-4">
            <Ticket className="h-6 w-6 text-amber-700" />
            <p className="mt-2 font-semibold">Pick a service</p>
            <p className="text-sm text-slate-600">Account opening, deposits, withdrawals and more.</p>
          </div>
          <div className="rounded-2xl bg-pastel-blue p-4">
            <Users className="h-6 w-6 text-blue-700" />
            <p className="mt-2 font-semibold">See your place</p>
            <p className="text-sm text-slate-600">Know how many people are ahead of you.</p>
          </div>
          <div className="rounded-2xl bg-pastel-green p-4">
            <Clock className="h-6 w-6 text-green-700" />
            <p className="mt-2 font-semibold">Know the wait</p>
            <p className="text-sm text-slate-600">An estimated waiting time that updates live.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
