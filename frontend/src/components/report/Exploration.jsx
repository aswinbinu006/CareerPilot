import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';

const inr = (value) => '₹' + value.toLocaleString('en-IN');
const card = 'p-5 sm:p-6 border border-borderMuted bg-surface rounded-xl space-y-4 break-inside-avoid shadow-subtle';
const inputStyle =
  'w-full block mt-1.5 border border-borderMuted focus:border-accent rounded-lg px-3.5 py-2.5 bg-background text-[14px] text-textPrimary focus:outline-none tabular-nums';

const fields = [
  ['budget', 'Annual budget'],
  ['tuition', 'Tuition'],
  ['other', 'Other costs including housing'],
  ['confirmed', 'Confirmed aid'],
];

function Compare({ marks }) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [check, setCheck] = useState(false);
  const original = /^(\d+(?:\.\d+)?)%?$/.exec(marks)?.[1] ?? '';

  async function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const n = (name) => Number(values.get(name));
    const input = {
      budget: n('budget'),
      annual_inr: {
        tuition: n('tuition'),
        other: n('other'),
        confirmed: n('confirmed'),
      },
    };
    if (check) {
      input.marks = n('marks');
      input.requirements = {
        minimum_percent: n('minimum'),
        required_subject: values.get('subject').trim(),
        subject_completed: values.get('completed') === 'yes',
      };
    }
    setBusy(true);
    setError('');
    try {
      const outcome = await api.compareScenario(input);
      setResult({ ...outcome, ...input });
    } catch {
      setError('Could not calculate. Check the amounts and your connection.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} onChange={() => setResult(null)} className={card}>
      <div className="space-y-1">
        <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-textPrimary">
          Can I afford this programme?
        </h2>
        <p className="text-[14px] text-textSecondary leading-relaxed">
          Use the same year for all amounts in INR. Leave out pending aid. Your entries are used for this calculation only.
        </p>
      </div>

      <fieldset disabled={busy} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          {fields.map(([name, label]) => (
            <label key={name} className="block text-[13px] font-medium text-textPrimary">
              {label}
              <input
                type="number"
                min="0"
                max="100000000"
                name={name}
                required
                className={inputStyle}
                defaultValue={name === 'confirmed' ? '0' : ''}
              />
            </label>
          ))}
        </div>

        <label className="flex items-start gap-2.5 text-[14px] text-textSecondary cursor-pointer pt-1">
          <input
            type="checkbox"
            className="mt-0.5 shrink-0"
            checked={check}
            onChange={(e) => setCheck(e.target.checked)}
          />
          <span>Compare a subject and minimum percentage from a programme bulletin</span>
        </label>

        {check && (
          <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-lg bg-surfaceLight border border-borderMuted">
            <label className="block text-[13px] font-medium text-textPrimary">
              Overall percentage
              <input
                type="number"
                name="marks"
                min="0"
                max="100"
                step="any"
                required
                className={inputStyle}
                defaultValue={original}
              />
            </label>
            <label className="block text-[13px] font-medium text-textPrimary">
              Required minimum (%)
              <input
                type="number"
                name="minimum"
                min="0"
                max="100"
                step="any"
                required
                className={inputStyle}
              />
            </label>
            <label className="block text-[13px] font-medium text-textPrimary">
              Required subject
              <input name="subject" required maxLength={80} className={inputStyle} />
            </label>
            <label className="block text-[13px] font-medium text-textPrimary">
              Did you complete it?
              <select name="completed" className={inputStyle} defaultValue="" required>
                <option disabled value="">
                  Choose
                </option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </label>
          </div>
        )}

        <button
          type="submit"
          className="px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-[14px] font-medium transition-colors cursor-pointer disabled:opacity-50"
        >
          {busy ? 'Calculating...' : 'Calculate'}
        </button>
      </fieldset>

      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}

      {result && (
        <div
          role="status"
          className={`animate-fade-in rounded-lg border p-4 space-y-1.5 text-[14px] tabular-nums ${
            result.gap > 0
              ? 'bg-warning-light border-warning-border text-textPrimary'
              : 'bg-accent-light border-accent/25 text-textPrimary'
          }`}
        >
          <p>
            Annual net cost (minimum ₹0) = {inr(result.annual_inr.tuition)} +{' '}
            {inr(result.annual_inr.other)} − {inr(result.annual_inr.confirmed)} ={' '}
            <strong>{inr(result.net_cost)}</strong>
          </p>
          <p className="font-semibold">
            {result.gap === 0
              ? 'Exactly on budget.'
              : inr(Math.abs(result.gap)) +
                (result.gap > 0 ? ' over budget.' : ' left in your budget.')}
          </p>
          {result.requirements && (
            <p className="pt-2 border-t border-borderMuted/60 text-[13px] text-textSecondary">
              {result.requirements.required_subject}{' '}
              {result.requirements.subject_completed ? 'completed' : 'missing'}.{' '}
              {result.marks}% against {result.requirements.minimum_percent}% minimum.{' '}
              {result.eligibility === 'eligible'
                ? 'Both checks passed.'
                : 'At least one check failed.'}{' '}
              These two checks cannot establish admission.
            </p>
          )}
        </div>
      )}
    </form>
  );
}

export default function Exploration({ report }) {
  const plan = report.recommendation;
  const [done, setDone] = useState(report.completed || []);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function deleteReport() {
    setSaving(true);
    setError('');
    try {
      await api.deleteReport(report.session_id);
      window.location.replace('/dashboard');
    } catch {
      setSaving(false);
      setError('Could not confirm deletion. Reload before trying again.');
    }
  }

  async function toggle(index) {
    setSaving(true);
    setError('');
    const next = done.includes(index) ? done.filter((i) => i !== index) : [...done, index];
    try {
      setDone((await api.saveProgress(report.session_id, next)).completed);
    } catch {
      setError('Your activity was not saved. Please retry.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 leading-relaxed text-[14px] sm:text-[15px]">
      {/* Summary Header Card */}
      <section className={card}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-textPrimary">
            Directions to explore
          </h2>
          <Link
            className="inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:underline shrink-0"
            to="/assessment?retake=true"
          >
            <span>{report.synthetic ? 'Start your assessment' : 'Try different answers'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <p className="text-textSecondary leading-relaxed max-w-[65ch]">
          One match per answer counts. A goal adds 4 points, an interest adds 3, and a favourite subject adds 2. These are keyword matches. Ties are alphabetical. The score cannot predict success or admission.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-surfaceLight border border-borderMuted text-[13px]">
          <div>
            <span className="text-textMuted block text-[12px] mb-0.5">Marks</span>
            <span className="font-medium text-textPrimary tabular-nums">{plan.marks}</span>
          </div>
          <div>
            <span className="text-textMuted block text-[12px] mb-0.5">Budget</span>
            <span className="font-medium text-textPrimary">{plan.budget}</span>
          </div>
          <div>
            <span className="text-textMuted block text-[12px] mb-0.5">Location</span>
            <span className="font-medium text-textPrimary">{plan.location}</span>
          </div>
        </div>

        <p className="text-[13px] text-textMuted">
          These constraints are separate from interest fit. Verify the course, location, entry rules, and costs before applying.
        </p>

        {plan.question && (
          <p className="p-3.5 rounded-lg bg-accent-light border border-accent/20 text-[14px] font-medium text-textPrimary">
            {plan.question}
          </p>
        )}
        {plan.conflicts?.length > 0 && (
          <p className="text-[13px] text-warning bg-warning-light border border-warning-border rounded-lg p-3">
            Conflicting answers left these fields out of the ranking · {plan.conflicts.join(', ')}
          </p>
        )}
        {plan.choices.length === 0 && (
          <p className="text-[14px] text-textSecondary">
            There is too little information to recommend a direction. Give one concrete task you enjoy and one you want to do.
          </p>
        )}
        {plan.choices.length > 1 && plan.choices[0].points === plan.choices[1].points && (
          <p className="text-[13px] text-textSecondary">
            Your highest scores are tied. The first option is shown alphabetically.
          </p>
        )}
      </section>

      {/* Ranked Choices */}
      {plan.choices.map((choice, i) => {
        const source = plan.sources[choice.source];
        const pct = Math.min(100, Math.round((choice.points / 9) * 100));
        return (
          <section
            key={choice.name}
            style={{ animationDelay: `${i * 75}ms` }}
            className={`${card} animate-fade-in card-lift`}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-borderMuted">
              <div>
                <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-textPrimary">
                  {choice.name}
                </h2>
              </div>
              <div className="text-right shrink-0">
                <strong className="text-[18px] font-semibold text-accent tabular-nums">
                  {choice.points} / 9
                </strong>
                <div className="w-20 h-1.5 bg-secondary rounded-full overflow-hidden mt-1">
                  <div
                    className="h-full bg-accent rounded-full animate-bar-fill"
                    style={{ width: `${pct}%`, animationDelay: `${120 + i * 75}ms` }}
                  />
                </div>
              </div>
            </div>

            <ul className="space-y-1.5 text-[14px] text-textSecondary">
              {choice.reasons.map((r) => (
                <li key={r.field} className="flex items-baseline gap-2.5">
                  <span className="font-semibold text-accent tabular-nums shrink-0">
                    +{r.points}
                  </span>
                  <span>
                    {r.field.replaceAll('_', ' ')} matched “{r.term}”
                  </span>
                </li>
              ))}
            </ul>

            <div className="p-4 rounded-lg bg-surfaceLight border border-borderMuted space-y-3">
              <p className="text-[14px] text-textPrimary leading-relaxed">
                <strong className="font-semibold">Try this week. </strong>
                {choice.exercise}
              </p>
              {!report.synthetic && (
                <label className="inline-flex items-center gap-2.5 text-[13px] font-medium text-textPrimary cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={saving}
                    checked={done.includes(i)}
                    onChange={() => toggle(i)}
                  />
                  <span>Activity completed</span>
                </label>
              )}
            </div>

            {source ? (
              <div className="pt-3 border-t border-borderMuted text-[13px] text-textSecondary space-y-1">
                <p className="text-textPrimary">{source.fact}</p>
                <p className="text-textMuted">{source.section}</p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5">
                  <a
                    className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{source.label}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <span className="text-textMuted">· Reviewed {source.reviewed}</span>
                </div>
                <p className="text-[12px] text-textMuted pt-0.5">
                  This reference covers the route or subject only. The ranking comes from your answers.
                </p>
              </div>
            ) : (
              <p className="text-[13px] text-textMuted pt-2 border-t border-borderMuted">
                No reviewed source is available for this option.
              </p>
            )}
          </section>
        );
      })}

      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}

      {!report.synthetic && <Compare marks={plan.marks} />}

      {!report.synthetic && (
        <section className="p-5 sm:p-6 border border-danger-border bg-danger-light/50 rounded-xl no-print text-[14px]">
          {confirmDelete ? (
            <div className="space-y-3">
              <p className="text-textPrimary">
                Delete this report, its answers, progress, and linked saved messages? This cannot be undone.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setConfirmDelete(false)}
                  className="px-4 py-2 rounded-lg bg-surface border border-borderMuted text-textPrimary text-[13px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={deleteReport}
                  className="px-4 py-2 rounded-lg bg-danger text-white text-[13px] font-medium cursor-pointer disabled:opacity-50"
                >
                  Confirm report deletion
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-textPrimary text-[14px]">Delete report</h3>
                <p className="text-[13px] text-textSecondary">
                  Permanently remove this report and its linked activity records.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmDelete(true)}
                className="px-3.5 py-2 rounded-lg bg-surface border border-danger-border text-danger hover:bg-danger-light text-[13px] font-medium transition-colors cursor-pointer shrink-0 self-start sm:self-center"
              >
                Delete this report
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
