import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';

const inr = value => '₹' + value.toLocaleString('en-IN');
const card = 'p-5 sm:p-7 border border-borderMuted bg-surface rounded-2xl space-y-4 break-inside-avoid';
const fields = [['budget', 'Annual budget'], ['tuition', 'Tuition'], ['other', 'Other costs including housing'], ['confirmed', 'Confirmed aid']];

function Compare({ marks }) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [check, setCheck] = useState(false);
  const original = /^(\d+(?:\.\d+)?)%?$/.exec(marks)?.[1] ?? '';
  async function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const n = name => Number(values.get(name));
    const input = { budget: n('budget'), annual_inr: {
      tuition: n('tuition'), other: n('other'), confirmed: n('confirmed'),
    }};
    if (check) {
      input.marks = n('marks');
      input.requirements = { minimum_percent: n('minimum'), required_subject: values.get('subject').trim(),
        subject_completed: values.get('completed') === 'yes' };
    }
    setBusy(true);
    setError('');
    try {
      const outcome = await api.compareScenario(input);
      setResult({ ...outcome, ...input });
    } catch {
      setError('Could not calculate. Check the amounts and your connection.');
    } finally { setBusy(false); }
  }
  const style = 'w-full block mt-2 border border-borderMuted rounded-xl px-3 py-2 bg-background';
  return <form onSubmit={submit} onChange={() => setResult(null)} className={card}>
    <h2 className="font-serif text-2xl">Can I afford this programme?</h2>
    <p>Use the same year for all amounts in INR. Leave out pending aid. Your entries are for this calculation only.</p>
    <fieldset disabled={busy} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        {fields.map(([name, label]) => <label key={name}>{label}
          <input type="number" min="0" max="100000000" name={name} required className={style}
            defaultValue={name === 'confirmed' ? '0' : ''} />
        </label>)}
      </div>
      <label className="flex gap-2"><input type="checkbox" checked={check} onChange={e => setCheck(e.target.checked)} />
        Compare a subject and minimum percentage from a programme bulletin</label>
      {check && <div className="grid sm:grid-cols-2 gap-4">
        <label>Overall percentage<input type="number" name="marks" min="0" max="100" step="any" required className={style} defaultValue={original} /></label>
        <label>Required minimum (%)<input type="number" name="minimum" min="0" max="100" step="any" required className={style} /></label>
        <label>Required subject<input name="subject" required maxLength={80} className={style} /></label>
        <label>Did you complete it?<select name="completed" className={style} defaultValue="" required>
          <option disabled value="">Choose</option><option value="yes">Yes</option><option value="no">No</option>
        </select></label>
      </div>}
      <button className="bg-accent text-white px-6 py-3 rounded-full">{busy ? 'Calculating...' : 'Calculate'}</button>
    </fieldset>
    {error && <p role="alert">{error}</p>}
    {result && <div role="status" className="rounded-xl bg-background p-4 space-y-2">
      <p>Annual net cost (minimum ₹0) = {inr(result.annual_inr.tuition)} + {inr(result.annual_inr.other)} − {inr(result.annual_inr.confirmed)} = <strong>{inr(result.net_cost)}</strong></p>
      <p>{result.gap === 0 ? 'Exactly on budget.' : inr(Math.abs(result.gap)) + (result.gap > 0 ? ' over budget.' : ' left in your budget.')}</p>
      {result.requirements && <p>{result.requirements.required_subject} {result.requirements.subject_completed ? 'completed' : 'missing'}.
        {' '}{result.marks}% against {result.requirements.minimum_percent}% minimum.
        {' '}{result.eligibility === 'eligible' ? 'Both checks passed.' : 'At least one check failed.'} These two checks cannot establish admission.</p>}
    </div>}
  </form>;
}

export default function Exploration({ report }) {
  const plan = report.recommendation;
  const [done, setDone] = useState(report.completed || []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  async function toggle(index) {
    setSaving(true);
    setError('');
    const next = done.includes(index) ? done.filter(i => i !== index) : [...done, index];
    try {
      setDone((await api.saveProgress(report.session_id, next)).completed);
    } catch { setError('Your activity was not saved. Please retry.'); }
    finally { setSaving(false); }
  }
  return <div className="space-y-6 leading-relaxed text-sm sm:text-base">
    <section className={card}>
      <h2 className="font-serif text-3xl">Directions to explore</h2>
      <p>One match per answer counts. A goal adds 4 points, an interest adds 3 and a favourite subject adds 2.
        These are keyword matches. Ties are alphabetical. The score cannot predict success or admission.</p>
      <p>Marks · {plan.marks} &nbsp; Budget · {plan.budget} &nbsp; Location · {plan.location}</p>
      <p>These constraints are separate from interest fit. Verify the course, location, entry rules and costs before applying.</p>
      {plan.question && <strong className="block">{plan.question}</strong>}
      <Link className="text-accent underline" to="/assessment?retake=true">{report.synthetic ? 'Start your assessment' : 'Try different answers'}</Link>
    </section>
    {plan.choices.map((choice, i) => {
      const source = plan.sources[choice.source];
      return <section key={choice.name} className={card}>
        <div className="flex gap-4 justify-between items-start">
          <h2 className="font-serif text-2xl">{choice.name}</h2>
          <strong className="text-accent whitespace-nowrap">{choice.points} / 9</strong>
        </div>
        <ul>{choice.reasons.map(r => <li key={r.field}>+{r.points} · {r.field.replaceAll('_', ' ')} matched “{r.term}”</li>)}</ul>
        <p><strong>Try this week. </strong>{choice.exercise}</p>
        {!report.synthetic && <label className="flex gap-2"><input type="checkbox" disabled={saving} checked={done.includes(i)} onChange={() => toggle(i)} />Activity completed</label>}
        {source ? <div className="border-t border-borderMuted pt-4 text-sm">
          <p>{source.fact}</p>
          <a className="underline text-accent" href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a> · Reviewed {source.reviewed}
          <p>This reference covers the route or subject only. The ranking comes from your answers.</p>
        </div> : <p>No reviewed source is available for this option.</p>}
      </section>;
    })}
    {error && <p role="alert">{error}</p>}
    {!report.synthetic && <Compare marks={plan.marks} />}
  </div>;
}
