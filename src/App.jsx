import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowUpRight, BookOpenCheck, Calculator, CalendarDays,
  CheckCircle2, ChevronRight, CircleAlert, Gauge, GraduationCap,
  LayoutDashboard, RotateCcw, ShieldCheck, SlidersHorizontal
} from 'lucide-react';

const TARGET = 75;
const fmt = (value) => Number(value).toFixed(2).replace(/\.00$/, '');

function StatCard({ label, value, helper, icon: Icon, tone = 'blue' }) {
  return (
    <div className={`stat-card ${tone}`}>
      <div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={17} /></span></div>
      <div className="stat-value">{value}</div>
      <div className="stat-helper">{helper}</div>
    </div>
  );
}

function NumberField({ label, value, onChange, min = 0, max, step = 1, hint }) {
  const [draft, setDraft] = useState(String(value));

  // Sync when the parent changes the value externally (for example, Reset
  // or when a related field changes the valid range).
  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const commit = () => {
    if (draft.trim() === '') {
      setDraft(String(value));
      return;
    }

    const parsed = Number(draft);
    if (!Number.isFinite(parsed)) {
      setDraft(String(value));
      return;
    }

    const bounded = Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min, parsed));
    const normalized = step === 1 ? Math.floor(bounded) : bounded;
    onChange(normalized);
    setDraft(String(normalized));
  };

  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.currentTarget.blur();
          }
        }}
      />
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

function ProgressBar({ value, tone = 'blue' }) {
  const safeValue = Math.min(100, Math.max(0, value));
  return <div className="progress-track"><div className={`progress-fill ${tone}`} style={{ width: `${safeValue}%` }} /></div>;
}

function AdvancePlanner() {
  const [conducted, setConducted] = useState(264);
  const [attended, setAttended] = useState(185);
  const [total, setTotal] = useState(443);
  const [target, setTarget] = useState(75);
  const [plannedAttend, setPlannedAttend] = useState(148);

  const safeConducted = Math.max(1, conducted);
  const safeTotal = Math.max(safeConducted, total);
  const safeAttended = Math.min(safeConducted, Math.max(0, attended));
  const remaining = safeTotal - safeConducted;
  const currentPct = (safeAttended / safeConducted) * 100;
  const needed = Math.ceil((target / 100) * safeTotal) - safeAttended;
  const maxPossible = ((safeAttended + remaining) / safeTotal) * 100;
  const required = Math.min(remaining, Math.max(0, needed));
  const sliderValue = Math.min(remaining, Math.max(0, plannedAttend));
  const projected = ((safeAttended + sliderValue) / safeTotal) * 100;
  const tone = currentPct > 75 ? 'green' : currentPct >= 65 ? 'amber' : 'red';

  const updateConducted = (value) => {
    const next = Math.max(1, Math.floor(value));
    setConducted(next);
    setTotal((old) => Math.max(old, next));
    setAttended((old) => Math.min(old, next));
    setPlannedAttend(0);
  };
  const updateTotal = (value) => setTotal(Math.max(safeConducted, Math.floor(value)));
  const updateAttended = (value) => setAttended(Math.min(safeConducted, Math.max(0, Math.floor(value))));

  return (
    <>
      <section className="page-heading">
        <div><div className="eyebrow"><CalendarDays size={14} /> PLAN AHEAD</div><h1>Advance semester planner</h1><p>Map out the rest of your semester and know exactly how many classes you need to attend.</p></div>
        <div className="heading-mark"><GraduationCap size={27} /></div>
      </section>

      <section className="panel">
        <div className="panel-heading"><div><h2>Semester details</h2><p>Enter your current attendance and semester estimate.</p></div><span className="panel-icon"><SlidersHorizontal size={18} /></span></div>
        <div className="field-grid">
          <NumberField label="Classes conducted so far" value={conducted} min={1} onChange={updateConducted} />
          <NumberField label="Classes attended so far" value={attended} min={0} max={conducted} onChange={updateAttended} />
          <NumberField label="Total semester classes expected" value={total} min={conducted} onChange={updateTotal} />
          <NumberField label="Target final attendance" value={target} min={50} max={100} step={0.5} onChange={(v) => setTarget(Math.min(100, Math.max(50, v)))} hint="Allowed range: 50%–100%" />
        </div>
      </section>

      <section className="stats-grid">
        <StatCard label="Current attendance" value={`${fmt(currentPct)}%`} helper={`${safeAttended} of ${safeConducted} classes`} icon={Gauge} tone={tone} />
        <StatCard label="Classes remaining" value={remaining} helper="Estimated classes left" icon={CalendarDays} tone="blue" />
        <StatCard label="Your target" value={`${fmt(target)}%`} helper="End-of-semester goal" icon={ShieldCheck} tone="violet" />
      </section>

      <section className="panel analysis-panel">
        <div className="panel-heading"><div><div className="eyebrow">THE BREAKDOWN</div><h2>Final semester goal analysis</h2><p>Here's what your remaining classes mean for your target.</p></div></div>
        <div className="current-progress"><div className="progress-copy"><span>Current attendance progress</span><strong>{fmt(currentPct)}%</strong></div><ProgressBar value={currentPct} tone={tone} /><div className="progress-labels"><span>0%</span><span>75% benchmark</span><span>100%</span></div></div>
        {needed <= 0 ? (
          <div className="result-box success"><div className="result-symbol"><CheckCircle2 /></div><div><h3>Goal already secured!</h3><p>You need <b>0 more classes</b>. Based on the projected semester total, you could skip all remaining {remaining} classes and still finish with <b>{fmt((safeAttended / safeTotal) * 100)}%</b>.</p></div></div>
        ) : needed > remaining ? (
          <div className="result-box danger"><div className="result-symbol"><CircleAlert /></div><div><h3>Target mathematically unreachable</h3><p>You need <b>{needed} more classes</b>, but only {remaining} remain. Even attending every remaining class would bring you to a maximum of <b>{fmt(maxPossible)}%</b>.</p></div></div>
        ) : (
          <div className="result-box info"><div className="result-symbol"><Activity /></div><div><h3>Attend {needed} of your {remaining} remaining classes</h3><p>To finish at or above {fmt(target)}%, you must:</p><ul><li>Attend at least <b>{needed} classes</b>.</li><li>You can safely miss up to <b>{remaining - needed} classes</b>.</li><li>Maintain at least <b>{fmt((needed / Math.max(1, remaining)) * 100)}%</b> attendance in the remaining classes.</li></ul></div></div>
        )}
      </section>

      <section className="panel simulator-panel">
        <div className="panel-heading"><div><div className="eyebrow">INTERACTIVE TOOL</div><h2>What-if simulator</h2><p>Move the slider to see how your final attendance changes.</p></div><span className="panel-icon"><SlidersHorizontal size={18} /></span></div>
        <div className="slider-header"><label htmlFor="planned-attend">Classes you plan to attend</label><strong>{sliderValue} <small>/ {remaining}</small></strong></div>
        <input id="planned-attend" className="range-input" type="range" min="0" max={remaining} value={sliderValue} onChange={(e) => setPlannedAttend(Number(e.target.value))} />
        <div className="range-labels"><span>0 classes</span><span>{remaining} classes</span></div>
        <div className="simulation-result"><div><span className="muted-label">Projected final attendance</span><div className="simulation-number">{fmt(projected)}<span>%</span></div></div><div className="simulation-side"><span className="muted-label">You would miss</span><strong>{remaining - sliderValue} classes</strong><span className={`mini-status ${projected >= target ? 'good' : 'bad'}`}>{projected >= target ? 'On track to hit your goal' : 'Below your target'}</span></div></div>
        <ProgressBar value={projected} tone={projected >= target ? 'green' : 'amber'} />
      </section>
    </>
  );
}

function CurrentForecaster() {
  const [attended, setAttended] = useState(198);
  const [conducted, setConducted] = useState(264);
  const invalid = attended > conducted;
  const pct = invalid || conducted < 1 ? 0 : (attended / conducted) * 100;
  const zone = pct > 75 ? 'safe' : pct >= 65 ? 'warning' : 'danger';
  const safeBunks = Math.floor((attended - 0.75 * conducted) / 0.75);
  const needed = Math.ceil((0.75 * conducted - attended) / 0.25);

  const reset = () => { setAttended(198); setConducted(264); };
  return (
    <>
      <section className="page-heading">
        <div><div className="eyebrow"><Activity size={14} /> CHECK RIGHT NOW</div><h1>Attendance & bunk forecaster</h1><p>Check your current percentage and find out how many classes you can safely miss.</p></div>
        <div className="heading-mark"><Calculator size={27} /></div>
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Your attendance so far</h2><p>Enter the totals shown in your attendance record.</p></div><button className="reset-button" onClick={reset}><RotateCcw size={14} /> Reset</button></div>
        <div className="field-grid two-fields">
          <NumberField label="Total classes attended" value={attended} min={0} onChange={(v) => setAttended(Math.max(0, Math.floor(v)))} />
          <NumberField label="Total classes held" value={conducted} min={1} onChange={(v) => setConducted(Math.max(1, Math.floor(v)))} />
        </div>
        {invalid ? <div className="result-box danger compact"><CircleAlert /><div><h3>Check your numbers</h3><p>Attended classes cannot exceed total classes held.</p></div></div> : (
          <div className={`attendance-display ${zone}`}>
            <div className="attendance-display-top"><span>YOUR CURRENT ATTENDANCE</span><span className="zone-pill">{zone === 'safe' ? 'SAFE ZONE' : zone === 'warning' ? 'WARNING ZONE' : 'DANGER ZONE'}</span></div>
            <div className="big-percentage">{fmt(pct)}<span>%</span></div>
            <p>{attended} classes attended out of {conducted} held</p>
            <ProgressBar value={pct} tone={zone === 'safe' ? 'green' : zone === 'warning' ? 'amber' : 'red'} />
            <div className="threshold-row"><span>0%</span><span>65% warning</span><span>75% target</span><span>100%</span></div>
          </div>
        )}
      </section>
      {!invalid && <section className="panel action-panel"><div className="panel-heading"><div><div className="eyebrow">YOUR NEXT MOVE</div><h2>Immediate next action</h2><p>Based on the 75% attendance requirement.</p></div><span className="panel-icon"><ArrowUpRight size={18} /></span></div>
        {pct >= 75 ? <div className="result-box success"><div className="result-symbol"><CheckCircle2 /></div><div><h3>You can safely bunk {safeBunks} class{safeBunks === 1 ? '' : 'es'} right now.</h3><p>Skipping {safeBunks} consecutive classes keeps your attendance at or above 75%, assuming no other classes are added.</p></div></div> : <div className="result-box danger"><div className="result-symbol"><CircleAlert /></div><div><h3>Attend the next {needed} consecutive classes.</h3><p>Attend these {needed} classes without missing any to bring your attendance back to 75%.</p></div></div>}
      </section>}
    </>
  );
}

export default function App() {
  const [page, setPage] = useState('planner');
  const [mobileMenu, setMobileMenu] = useState(false);
  const activeTitle = page === 'planner' ? 'Semester planner' : 'Bunk forecaster';
  const content = useMemo(() => page === 'planner' ? <AdvancePlanner /> : <CurrentForecaster />, [page]);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>
        <div className="brand"><div className="brand-logo"><BookOpenCheck size={21} /></div><div><strong>attendly<span>.</span></strong><small>STUDENT TOOLKIT</small></div></div>
        <div className="nav-label">WORKSPACE</div>
        <button className={`nav-item ${page === 'planner' ? 'active' : ''}`} onClick={() => { setPage('planner'); setMobileMenu(false); }}><LayoutDashboard size={18} /><span>Advance planner</span>{page === 'planner' && <ChevronRight className="nav-arrow" size={16} />}</button>
        <button className={`nav-item ${page === 'forecaster' ? 'active' : ''}`} onClick={() => { setPage('forecaster'); setMobileMenu(false); }}><Gauge size={18} /><span>Bunk forecaster</span>{page === 'forecaster' && <ChevronRight className="nav-arrow" size={16} />}</button>
        <div className="sidebar-bottom"><div className="sidebar-tip"><div className="tip-icon"><ShieldCheck size={17} /></div><strong>Stay above 75%</strong><p>Plan smart. Keep track. Finish strong.</p></div><div className="sidebar-footer">Made for students <span>✦</span></div></div>
      </aside>
      {mobileMenu && <button className="mobile-overlay" aria-label="Close navigation" onClick={() => setMobileMenu(false)} />}
      <main className="main-area">
        <header className="topbar"><button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation"><SlidersHorizontal size={19} /></button><div className="breadcrumb">Workspace <ChevronRight size={14} /> <strong>{activeTitle}</strong></div><div className="topbar-right"><span className="live-dot" /> Calculator ready</div></header>
        <div className="content-wrap">{content}<footer className="page-footer"><span>ATTENDLY <span className="footer-dot">·</span> ATTEND WITH INTENTION</span><span>Calculations use a 75% attendance benchmark.</span></footer></div>
      </main>
    </div>
  );
}
