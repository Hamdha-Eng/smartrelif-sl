import { Fragment, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle, ArrowRight, CalendarDays, CheckCheck, ChevronDown, ChevronLeft, ChevronRight,
  CircleCheck, History, Save, ShieldCheck, Users,
} from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import SearchInput from '../../components/ui/SearchInput';
import Select from '../../components/ui/Select';
import HorizontalScroller from '../../components/ui/HorizontalScroller';
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/States';
import { useAsync } from '../../hooks/useAsync';
import { useDebounce } from '../../hooks/useDebounce';
import { getRollCallData, saveAttendance } from '../../services/attendanceService';
import { ATTENDANCE_STATUS, PERIODS, formatTime } from '../../constants/schedule';
import {
  dayName, formatLongDate, isInWeek, isSameDay, lastSchoolDay, shiftSchoolDay, startOfWeek, toISODate,
} from '../../utils/dates';
import { affectedEntries, freePeriods, isOffDuty, reliefCapacity, rollCallSummary } from '../../utils/attendance';
import StatusSegmentedControl from './StatusSegmentedControl';
import AffectedPeriodsPanel from './AffectedPeriodsPanel';

function parseDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

/**
 * SRSL-51: Daily Attendance roll call.
 *
 * State design:
 *  - The date lives in the URL (?date=2026-11-27) so a refresh keeps it.
 *  - Saved statuses come from the server. Unsaved clicks are kept separately in
 *    `edits`, so "what changed" is always known: the Save button shows the
 *    count, and the page warns before you leave with unsaved changes.
 *  - Rows are ordered by the *saved* status (off-duty first), not the live one,
 *    so a row doesn't jump away from the mouse the moment you click "Absent".
 */
export default function DailyAttendancePage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const latest = useMemo(() => lastSchoolDay(), []);
  const date = useMemo(() => parseDate(params.get('date')) ?? latest, [params, latest]);
  const iso = toISODate(date);
  const day = dayName(date);

  const { data, error, loading, reload } = useAsync(() => getRollCallData(date), [iso]);

  // Unsaved changes, tagged with their date so switching days drops them cleanly.
  const [edits, setEdits] = useState({ date: iso, map: {} });
  const pending = useMemo(() => (edits.date === iso ? edits.map : {}), [edits, iso]);
  const dirtyCount = Object.keys(pending).length;

  const [expanded, setExpanded] = useState(() => new Set());
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const debouncedQuery = useDebounce(query);

  // Warn before closing the tab with unsaved roll-call changes.
  useEffect(() => {
    if (!dirtyCount) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirtyCount]);

  const saved = useMemo(
    () => Object.fromEntries((data?.attendances ?? []).map((a) => [a.user_id, a.status])),
    [data],
  );
  const statuses = useMemo(() => ({ ...saved, ...pending }), [saved, pending]);

  const lookups = useMemo(() => data && ({
    classById: Object.fromEntries(data.classes.map((c) => [c.class_id, c])),
    subjectById: Object.fromEntries(data.subjects.map((s) => [s.subject_id, s])),
  }), [data]);

  const weekStart = startOfWeek(date);
  const reliefCount = useMemo(() => {
    const counts = {};
    (data?.reliefs ?? []).forEach((r) => {
      if (r.user_id && isInWeek(r.date, weekStart)) counts[r.user_id] = (counts[r.user_id] ?? 0) + 1;
    });
    return counts;
  }, [data, weekStart]);

  const teacherIds = useMemo(() => (data?.teachers ?? []).map((t) => t.user_id), [data]);
  const summary = useMemo(
    () => (data ? rollCallSummary(teacherIds, statuses, data.timetable, day) : null),
    [data, teacherIds, statuses, day],
  );
  const disruptedPeriods = useMemo(() => [...new Set((summary?.affected ?? []).map((e) => e.period))].sort((a, b) => a - b), [summary]);
  const capacity = useMemo(
    () => (data ? reliefCapacity(disruptedPeriods, statuses, data.timetable, day) : {}),
    [data, disruptedPeriods, statuses, day],
  );
  // Lessons already covered earlier today (a relief with a substitute assigned).
  const coveredToday = useMemo(
    () => new Set((data?.reliefs ?? []).filter((r) => r.user_id && isSameDay(r.date, date)).map((r) => r.entry_id)),
    [data, date],
  );

  const departments = useMemo(
    () => [...new Set((data?.teachers ?? []).map((t) => t.subjects[0]?.subject_group ?? 'Unassigned'))].sort(),
    [data],
  );

  const rows = useMemo(() => {
    if (!data) return [];
    const q = debouncedQuery.trim().toLowerCase();
    return data.teachers
      .filter((t) => !q || `${t.full_name} #${t.user_id} ${t.subjects.map((s) => s.subject_name).join(' ')}`.toLowerCase().includes(q))
      .filter((t) => department === 'all' || (t.subjects[0]?.subject_group ?? 'Unassigned') === department)
      .filter((t) => {
        if (statusFilter === 'all') return true;
        if (statusFilter === 'unmarked') return !statuses[t.user_id];
        if (statusFilter === 'off') return isOffDuty(statuses[t.user_id]);
        return statuses[t.user_id] === statusFilter;
      })
      .sort((a, b) => Number(isOffDuty(saved[b.user_id])) - Number(isOffDuty(saved[a.user_id])) || a.full_name.localeCompare(b.full_name));
  }, [data, debouncedQuery, department, statusFilter, statuses, saved]);

  // ---- actions ----
  const setStatus = (id, status) => {
    setEdits((prev) => {
      const map = { ...(prev.date === iso ? prev.map : {}) };
      if (saved[id] === status) delete map[id]; // back to the saved value: no longer a change
      else map[id] = status;
      return { date: iso, map };
    });
    // Open the alert automatically when someone is marked off duty, so the impact is visible at once.
    setExpanded((prev) => {
      const next = new Set(prev);
      if (isOffDuty(status)) next.add(id); else next.delete(id);
      return next;
    });
    setNotice(null);
  };

  const markRemainingPresent = () => {
    setEdits((prev) => {
      const map = { ...(prev.date === iso ? prev.map : {}) };
      teacherIds.forEach((id) => { if (!statuses[id]) map[id] = ATTENDANCE_STATUS.PRESENT; });
      return { date: iso, map };
    });
  };

  const toggle = (id) => setExpanded((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const save = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const records = Object.entries(statuses).map(([user_id, status]) => ({ user_id: Number(user_id), status }));
      const result = await saveAttendance(date, records);
      setEdits({ date: iso, map: {} });
      setNotice({ type: 'success', text: `Attendance saved for ${formatLongDate(date)}. ${result.pendingReliefs?.length ?? 0} relief period(s) are waiting for a substitute.` });
      reload();
      return true;
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const proceed = async () => {
    if (dirtyCount && !(await save())) return;
    navigate(`/relief?date=${iso}`);
  };

  const goToDate = (d) => {
    if (dirtyCount && !window.confirm('You have unsaved attendance changes. Leave this day without saving?')) return;
    setParams(isSameDay(d, latest) ? {} : { date: toISODate(d) });
    setExpanded(new Set());
  };

  const pendingReliefs = summary ? summary.affected.filter((e) => !coveredToday.has(e.entry_id)).length : 0;

  return (
    <>
      <PageHeader
        breadcrumb={['Morning Roll Call', `${formatLongDate(date)}`]}
        title="Daily Attendance"
        description="Record morning staff presence to detect affected timetable periods automatically and start relief distribution."
        actions={
          summary && (
            <div className="min-w-60 rounded-xl bg-white p-3 shadow-sm">
              <div className="flex justify-between text-sm"><span className="font-medium text-slate-700">Roll Call Progress</span><span className="font-semibold text-primary-600">{summary.progressPct}%</span></div>
              <div className="my-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-primary-600" style={{ width: `${summary.progressPct}%` }} /></div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">{summary.marked} of {summary.total} verified</span>{summary.pending > 0 && <span className="font-medium text-red-600">{summary.pending} Pending</span>}</div>
            </div>
          )
        }
      />

      <div className="no-print mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 rounded-xl bg-white p-1 shadow-sm">
          <button type="button" onClick={() => goToDate(shiftSchoolDay(date, -1))} className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100" aria-label="Previous school day"><ChevronLeft className="h-4 w-4" /></button>
          <span className="flex items-center gap-2 px-2 text-sm font-semibold text-slate-800"><CalendarDays className="h-4 w-4 text-primary-600" aria-hidden="true" />{formatLongDate(date)}</span>
          <button type="button" onClick={() => goToDate(shiftSchoolDay(date, 1))} disabled={date >= latest} className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30" aria-label="Next school day"><ChevronRight className="h-4 w-4" /></button>
        </div>
        {isSameDay(date, latest)
          ? <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700">Latest school day</span>
          : <button type="button" onClick={() => goToDate(latest)} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-primary-700 shadow-sm">Jump to latest</button>}
      </div>

      {loading && !data && <LoadingState label="Loading staff list…" />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data && summary && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <SearchInput className="min-w-56 flex-1" value={query} onChange={setQuery} placeholder="Search teacher by name or staff ID (e.g. #12)" label="Search teachers" />
            <Select label="Department" className="w-48" value={department} onChange={setDepartment}
              options={[{ value: 'all', label: `All Departments (${departments.length})` }, ...departments.map((d) => ({ value: d, label: d }))]} />
            <Select label="Status" className="w-44" value={statusFilter} onChange={setStatusFilter}
              options={[
                { value: 'all', label: 'All Staff Statuses' }, { value: 'unmarked', label: 'Not marked yet' },
                { value: 'off', label: 'Off duty (any)' }, { value: ATTENDANCE_STATUS.PRESENT, label: 'Present' },
                { value: ATTENDANCE_STATUS.ABSENT, label: 'Absent' }, { value: ATTENDANCE_STATUS.MORNING_HALF, label: 'Morning half-day' },
                { value: ATTENDANCE_STATUS.AFTERNOON_HALF, label: 'Afternoon half-day' },
              ]} />
            <Button variant="secondary" icon={CheckCheck} onClick={markRemainingPresent} disabled={summary.pending === 0}>Mark Remaining as Present</Button>
            <Button icon={Save} onClick={save} disabled={saving || dirtyCount === 0}>{saving ? 'Saving…' : `Save${dirtyCount ? ` (${dirtyCount})` : 'd'}`}</Button>
          </div>

          {notice && (
            <p role={notice.type === 'error' ? 'alert' : 'status'} className={`mb-4 rounded-xl px-4 py-3 text-sm font-medium ${notice.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-primary-50 text-primary-800'}`}>
              {notice.text}
            </p>
          )}

          <div className="mb-4 rounded-2xl bg-primary-50 px-4 py-3 text-sm text-slate-800" role="status">
            <p className="flex flex-wrap items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary-600" aria-hidden="true" />
              Attendance check: <strong>{summary.marked} teachers recorded.</strong>
              {summary.offDuty > 0 && (
                <span className="text-red-700">{summary.offDuty} on leave generating {summary.affected.length} disrupted classroom period{summary.affected.length === 1 ? '' : 's'}.</span>
              )}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              <span className="text-red-600">●</span> {summary.absent} Absent • <span className="text-primary-600">●</span> {summary.halfDay} Half-Day
              {dirtyCount > 0 && <span className="ml-2 font-semibold text-amber-700">• {dirtyCount} unsaved change{dirtyCount === 1 ? '' : 's'}</span>}
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            {rows.length === 0 ? (
              <EmptyState title="No teachers match these filters" />
            ) : (
              <HorizontalScroller label="Attendance table (swipe sideways for more columns)">
                <table className="w-full min-w-[980px] text-left text-sm">
                  <thead className="bg-primary-50/60 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    <tr>
                      <th scope="col" className="px-5 py-3">Teacher Name &amp; ID</th>
                      <th scope="col" className="px-4 py-3">Main Subject</th>
                      <th scope="col" className="px-4 py-3">Grade Scope</th>
                      <th scope="col" className="px-4 py-3">Today’s Status</th>
                      <th scope="col" className="px-4 py-3">Weekly Load</th>
                      <th scope="col" className="px-4 py-3">Affected Schedule / Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((t) => {
                      const status = statuses[t.user_id];
                      const off = isOffDuty(status);
                      const affected = off ? affectedEntries(t.user_id, status, data.timetable, day) : [];
                      const open = off && expanded.has(t.user_id) && affected.length > 0;
                      const free = freePeriods(t.user_id, data.timetable, day);
                      return (
                        <Fragment key={t.user_id}>
                          <tr className={off ? 'bg-red-50/40' : ''}>
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-3">
                                <Avatar name={t.full_name} />
                                <div>
                                  <p className="font-semibold text-slate-900">{t.full_name}</p>
                                  <p className="text-xs text-slate-500">Staff ID #{t.user_id}{pending[t.user_id] && <span className="ml-1 font-semibold text-amber-700">• unsaved</span>}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3"><span className="rounded-md bg-primary-50 px-2 py-1 text-xs font-semibold text-primary-700">{t.subjects[0]?.subject_name}</span></td>
                            <td className="whitespace-nowrap px-4 py-3 text-slate-700">Grade {t.grades_taught.join(', ')}</td>
                            <td className="px-4 py-3"><StatusSegmentedControl teacherName={t.full_name} value={status} onChange={(s) => setStatus(t.user_id, s)} /></td>
                            <td className="whitespace-nowrap px-4 py-3">
                              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                                <History className="h-3.5 w-3.5" aria-hidden="true" /> {reliefCount[t.user_id] ?? 0} dut{(reliefCount[t.user_id] ?? 0) === 1 ? 'y' : 'ies'}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {off ? (
                                affected.length ? (
                                  <button type="button" onClick={() => toggle(t.user_id)} aria-expanded={open}
                                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700">
                                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                                    {affected.length} Period{affected.length === 1 ? '' : 's'} Affected
                                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                                  </button>
                                ) : (
                                  <span className="text-xs text-slate-500">No lessons in this half of the day</span>
                                )
                              ) : status === ATTENDANCE_STATUS.PRESENT ? (
                                free.length ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-700">
                                    <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" /> Available P{free.join(', ')}
                                  </span>
                                ) : <span className="text-xs text-slate-500">Fully scheduled (0 free)</span>
                              ) : (
                                <span className="text-xs text-slate-400">Not marked</span>
                              )}
                            </td>
                          </tr>
                          {open && (
                            <tr className="bg-red-50/40">
                              <td colSpan={6} className="px-5 pb-4 pt-0">
                                <AffectedPeriodsPanel teacher={t} entries={affected} lookups={lookups} date={date} />
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </HorizontalScroller>
            )}
          </div>

          {/* Commit bar: always visible at the bottom so saving is never more than a click away. */}
          <div className="no-print sticky bottom-4 z-10 mt-4 flex flex-wrap items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-lg">
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 font-semibold text-slate-900">
                Ready to Commit Morning Roll Call
                {pendingReliefs > 0 && <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">{pendingReliefs} Relief{pendingReliefs === 1 ? '' : 's'} Needed</span>}
              </p>
              <p className="text-sm text-slate-600">
                {summary.offDuty} teacher{summary.offDuty === 1 ? '' : 's'} marked off duty. Saving creates a pending relief for every affected lesson.
              </p>
            </div>
            <Button variant="outline" icon={Save} onClick={save} disabled={saving || dirtyCount === 0}>Save Attendance</Button>
            <Button icon={ArrowRight} onClick={proceed} disabled={saving}>
              Proceed to Relief Queue{pendingReliefs ? ` (${pendingReliefs} Pending)` : ''}
            </Button>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">Class Periods Impact</h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                <li className="flex justify-between"><span className="text-slate-600">Disrupted periods</span><span className="font-semibold">{summary.affected.length}</span></li>
                <li className="flex justify-between"><span className="text-slate-600">Already covered</span><span className="font-semibold text-primary-700">{summary.affected.length - pendingReliefs}</span></li>
                <li className="flex justify-between"><span className="text-slate-600">Still need relief</span><span className="font-semibold text-red-600">{pendingReliefs}</span></li>
              </ul>
            </section>
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="flex items-center justify-between font-semibold text-slate-900">Morning Faculty Quorum <Users className="h-4 w-4 text-primary-600" aria-hidden="true" /></h2>
              <p className="mt-2 text-3xl font-bold text-slate-900">{summary.quorumPct}% <span className="text-base font-semibold text-slate-600">Staff Present</span></p>
              <p className={`mt-2 inline-block rounded-md px-2 py-1 text-xs font-semibold ${summary.quorumPct >= 85 || summary.marked < summary.total ? 'bg-primary-50 text-primary-700' : 'bg-red-50 text-red-700'}`}>
                {summary.marked < summary.total ? 'Roll call in progress' : summary.quorumPct >= 85 ? 'Operational (≥ 85% threshold)' : 'Below 85% operating threshold'}
              </p>
            </section>
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">Available Relief Capacity</h2>
              {disruptedPeriods.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">No disrupted periods today.</p>
              ) : (
                <ul className="mt-3 space-y-1.5 text-sm">
                  {disruptedPeriods.map((n) => {
                    const p = PERIODS.find((x) => x.number === n);
                    return (
                      <li key={n} className="flex justify-between gap-2">
                        <span className="text-slate-700">Period {n} ({formatTime(p.start)})</span>
                        <span className={`font-semibold ${capacity[n] <= 2 ? 'text-red-600' : 'text-primary-600'}`}>{capacity[n]} available</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
