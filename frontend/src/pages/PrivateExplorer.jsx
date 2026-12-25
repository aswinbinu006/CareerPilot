import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, RotateCcw } from 'lucide-react';
import { SkeletonCard } from '../components/common/Skeleton';
import { api } from '../services/api';

const panel = 'rounded-xl border border-borderMuted p-5 sm:p-6 bg-surface space-y-4 shadow-subtle';
const input =
  'w-full mt-1.5 rounded-lg bg-background px-3.5 py-2.5 border border-borderMuted focus:border-accent text-[14px] text-textPrimary focus:outline-none';
const amount = (value) => '₹' + value.toLocaleString('en-IN');

function CostCheck() {
  const [result, setResult] = useState('');
  const [isOver, setIsOver] = useState(false);

  function compare(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const [budget, fees, extras, aid] = ['budget', 'fees', 'extras', 'aid'].map((k) =>
      Number(form.get(k))
    );
    const net = Math.max(0, fees + extras - aid);
    const gap = net - budget;
    setIsOver(gap > 0);
    setResult(
      amount(fees) +
        ' + ' +
        amount(extras) +
        ' − ' +
        amount(aid) +
        ' gives an annual cost of ' +
        amount(net) +
        ' (minimum ₹0). ' +
        (gap === 0
          ? 'Exactly on budget.'
          : amount(Math.abs(gap)) + (gap > 0 ? ' over budget.' : ' left over.'))
    );
  }

  return (
    <form className={panel} onSubmit={compare} onChange={() => setResult('')} autoComplete="off">
      <div className="space-y-1">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-textPrimary">
          Compare annual costs privately
        </h2>
        <p className="text-[14px] text-textSecondary">
          Use one year of costs in INR. Only include confirmed aid.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {Object.entries({
          budget: 'Budget',
          fees: 'Tuition',
          extras: 'Other costs',
          aid: 'Confirmed aid',
        }).map(([key, label]) => (
          <label key={key} className="block text-[13px] font-medium text-textPrimary">
            {label}
            <input
              required
              className={`${input} tabular-nums`}
              name={key}
              type="number"
              min="0"
              max="100000000"
              defaultValue={key === 'aid' ? 0 : ''}
            />
          </label>
        ))}
      </div>

      <button
        type="submit"
        className="rounded-lg bg-accent hover:bg-accent-hover text-white py-2.5 px-5 text-[14px] font-medium transition-colors cursor-pointer"
      >
        Calculate privately
      </button>

      {result ? (
        <p
          role="status"
          className={`p-3.5 rounded-lg border text-[14px] tabular-nums ${
            isOver
              ? 'bg-warning-light border-warning-border text-textPrimary'
              : 'bg-accent-light border-accent/25 text-textPrimary'
          }`}
        >
          {result}
        </p>
      ) : (
        <p role="status" className="sr-only" />
      )}
    </form>
  );
}

export default function PrivateExplorer() {
  const [catalogue, setCatalogue] = useState([]);
  const [choices, setChoices] = useState({});
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .directions()
      .then((rows) => {
        if (active && Array.isArray(rows) && rows.length) setCatalogue(rows);
        else if (active) setFailed(true);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const subjects = [...new Set(catalogue.flatMap((p) => p.subject))].sort();
  const ranked = catalogue
    .map((row) => {
      const reasons = [];
      if (choices.goal === row.name) reasons.push(['Your goal', 4]);
      if (choices.activity === row.name) reasons.push(['Your chosen activity', 3]);
      if (row.subject.includes(choices.subject))
        reasons.push(['Related subject · ' + choices.subject, 2]);
      return {
        ...row,
        points: reasons.reduce((sum, entry) => sum + entry[1], 0),
        reasons,
      };
    })
    .filter((row) => row.points >= 3)
    .sort((a, b) => b.points - a.points);

  function select(key, title, options) {
    return (
      <label className="block text-[13px] font-medium text-textPrimary">
        {title}
        <select
          className={input}
          value={choices[key] || ''}
          onChange={(event) => setChoices({ ...choices, [key]: event.target.value })}
        >
          <option value="">Unsure / skip</option>
          {options.map(([id, text]) => (
            <option key={id} value={id}>
              {text}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-5 sm:px-6 py-10 space-y-6 text-textPrimary leading-relaxed">
      <div className="flex items-center justify-between pb-4 border-b border-borderMuted text-[13px]">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-medium text-textSecondary hover:text-textPrimary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>CareerPilot home</span>
        </Link>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 font-medium text-textSecondary hover:text-textPrimary transition-colors cursor-pointer"
          onClick={() => {
            setChoices({});
            setRevision((n) => n + 1);
          }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear answers</span>
        </button>
      </div>

      <div className="space-y-2">
        <p className="text-[13px] font-semibold text-accent">No account required</p>
        <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
          Explore privately
        </h1>
        <p className="text-[15px] text-textSecondary leading-relaxed max-w-[62ch]">
          Everyone loads the same catalogue. Your choices and calculations stay on this page. No account, name, or contact details needed. Clear your answers before sharing this device.
        </p>
      </div>

      {failed ? (
        <p
          role="alert"
          className="p-4 rounded-xl bg-danger-light border border-danger-border text-danger text-[14px]"
        >
          The catalogue could not load. Reload to try again.
        </p>
      ) : catalogue.length === 0 ? (
        <div role="status" aria-busy="true" aria-label="Loading directions">
          <span className="sr-only">Loading directions...</span>
          <SkeletonCard />
        </div>
      ) : (
        <section className={panel}>
          {select(
            'goal',
            'Which field would you like to try?',
            catalogue.map((row) => [row.name, row.name])
          )}
          {select(
            'activity',
            'Which activity appeals to you?',
            catalogue.map((row) => [row.name, row.exercise.split('. ')[0]])
          )}
          {select(
            'subject',
            'A subject you enjoy',
            subjects.map((name) => [name, name])
          )}
          <p className="text-[13px] text-textMuted pt-1">
            Compare the field and activity you picked. A subject can support them. The points describe preferences only.
          </p>
        </section>
      )}

      <div aria-live="polite" className="space-y-4">
        {ranked.map((row, idx) => (
          <section
            key={row.name}
            style={{ animationDelay: `${idx * 65}ms` }}
            className={`${panel} animate-fade-in card-lift`}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-borderMuted">
              <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-textPrimary tabular-nums">
                {row.name} · {row.points} / 9
              </h2>
              <div className="w-20 h-1.5 bg-secondary rounded-full overflow-hidden mt-2 shrink-0">
                <div
                  className="h-full bg-accent rounded-full animate-bar-fill"
                  style={{ width: `${Math.min(100, Math.round((row.points / 9) * 100))}%` }}
                />
              </div>
            </div>

            <div className="space-y-1 text-[14px] text-textSecondary">
              {row.reasons.map(([reason, weight]) => (
                <p key={reason}>
                  <span className="font-semibold text-accent tabular-nums">+{weight}</span> ·{' '}
                  {reason}
                </p>
              ))}
            </div>

            <p className="p-3.5 rounded-lg bg-surfaceLight border border-borderMuted text-[14px] text-textPrimary">
              {row.exercise}
            </p>

            <div className="pt-2 border-t border-borderMuted text-[13px] text-textSecondary space-y-1">
              <p className="text-textPrimary">{row.reference.fact}</p>
              <a
                href={row.reference.url}
                className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                <span>{row.reference.label}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <p className="text-[12px] text-textMuted">
                {row.reference.section} · Reviewed {row.reference.reviewed}
              </p>
            </div>
          </section>
        ))}
      </div>

      <CostCheck key={revision} />

      <p className="text-[13px] text-textMuted pb-6">
        External links open the institution’s site. Check current admission notices directly. No prediction of eligibility or admission is made here.
      </p>
    </main>
  );
}
