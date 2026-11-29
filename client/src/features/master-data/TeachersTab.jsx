import { useMemo, useState } from 'react';
import { Eye, LayoutGrid, List, Pencil } from 'lucide-react';
import SearchInput from '../../components/ui/SearchInput';
import Select from '../../components/ui/Select';
import Avatar from '../../components/ui/Avatar';
import StatusBadge from '../../components/ui/StatusBadge';
import WorkloadBar from '../../components/ui/WorkloadBar';
import Pagination from '../../components/ui/Pagination';
import HorizontalScroller from '../../components/ui/HorizontalScroller';
import { EmptyState } from '../../components/ui/States';
import { useDebounce } from '../../hooks/useDebounce';
import { paginate } from '../../utils/pagination';
import { filterTeachers } from './filterTeachers';

const PAGE_SIZE = 7; // matches the design ("Showing 1 to 7 of 45")

/**
 * SRSL-38: "Manage Staff" table with search, filters, pagination, and edit.
 * Filtering happens in the browser: a school has about 45-100 teachers, so
 * fetching them once and filtering locally is instant and saves server calls.
 */
export default function TeachersTab({ teachers, selectedId, onInspect, onEdit }) {
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('all');
  const [grade, setGrade] = useState('all');
  const [workload, setWorkload] = useState('all');
  const [view, setView] = useState('table');
  const [page, setPage] = useState(1);
  const debouncedQuery = useDebounce(query);

  const departments = useMemo(() => [...new Set(teachers.map((t) => t.department))].sort(), [teachers]);

  const filtered = useMemo(
    () => filterTeachers(teachers, { query: debouncedQuery, department, grade, workload }),
    [teachers, debouncedQuery, department, grade, workload],
  );
  const { items, pageCount, page: safePage } = paginate(filtered, page, PAGE_SIZE);

  // Any filter change sends the admin back to page 1, otherwise they could be
  // looking at an empty "page 5" of a 3-result list.
  const withReset = (setter) => (value) => { setter(value); setPage(1); };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <SearchInput
          className="min-w-56 flex-1"
          value={query}
          onChange={withReset(setQuery)}
          placeholder="Search by teacher name, email or subject"
          label="Search teachers"
        />
        <Select
          label="Department"
          className="w-48"
          value={department}
          onChange={withReset(setDepartment)}
          options={[{ value: 'all', label: 'All Departments' }, ...departments.map((d) => ({ value: d, label: d }))]}
        />
        <Select
          label="Grade"
          className="w-40"
          value={grade}
          onChange={withReset(setGrade)}
          options={[{ value: 'all', label: 'All Grades (6–13)' }, ...[6, 7, 8, 9, 10, 11, 12, 13].map((g) => ({ value: String(g), label: `Grade ${g}` }))]}
        />
        <Select
          label="Workload"
          className="w-44"
          value={workload}
          onChange={withReset(setWorkload)}
          options={[
            { value: 'all', label: 'All Workloads' },
            { value: 'standby', label: 'Standby (0 duties)' },
            { value: 'normal', label: 'Normal' },
            { value: 'near-cap', label: 'Near cap (3/4)' },
            { value: 'at-cap', label: 'At cap (4/4)' },
          ]}
        />
        <div className="flex rounded-lg bg-slate-100 p-0.5" role="group" aria-label="Layout">
          {[['table', List, 'Table view'], ['cards', LayoutGrid, 'Card view']].map(([v, Icon, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              aria-label={label}
              onClick={() => setView(v)}
              className={`rounded-md p-1.5 ${view === v ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-500'}`}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <EmptyState title="No teachers match these filters" message="Try a different name, or reset the department, grade and workload filters." />
        ) : view === 'table' ? (
          <HorizontalScroller label="Teachers table (swipe sideways for more columns)">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-primary-50/60 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th scope="col" className="sticky left-0 z-[1] bg-primary-50 px-5 py-3 shadow-[4px_0_6px_-4px_rgba(15,23,42,0.15)]">Staff Member</th>
                  <th scope="col" className="px-4 py-3">Department &amp; Subjects</th>
                  <th scope="col" className="px-4 py-3">Grades</th>
                  <th scope="col" className="px-4 py-3">Load</th>
                  <th scope="col" className="px-4 py-3">Weekly Relief</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((t) => {
                  const selected = t.user_id === selectedId;
                  return (
                    <tr key={t.user_id} className={`group ${selected ? 'bg-primary-50' : 'hover:bg-slate-50'}`}>
                      <td className={`sticky left-0 z-[1] px-5 py-3.5 shadow-[4px_0_6px_-4px_rgba(15,23,42,0.15)] ${selected ? 'bg-primary-50' : 'bg-white group-hover:bg-slate-50'}`}>
                        <div className="flex items-center gap-3">
                          <Avatar name={t.full_name} highlighted={selected} />
                          <div>
                            <button type="button" onClick={() => onInspect(t.user_id)} className={`text-left font-semibold hover:underline ${selected ? 'text-primary-700' : 'text-slate-900'}`}>
                              {t.full_name}
                            </button>
                            <p className="text-xs text-slate-500">Staff ID #{t.user_id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">{t.department}</p>
                        <p className="text-xs text-slate-500">{t.subjects.map((s) => s.subject_name).join(' & ')}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="whitespace-nowrap rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                          Gr {t.grades_taught.join(', ')}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-700">
                        <span className="font-semibold">{t.teachingLoad}</span> / {t.teachingLoadCap} pds
                      </td>
                      <td className="px-4 py-3.5"><WorkloadBar count={t.reliefCount} /></td>
                      <td className="px-4 py-3.5"><StatusBadge status={t.status} /></td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-1">
                          <button type="button" onClick={() => onInspect(t.user_id)} className={`rounded-lg p-2 hover:bg-slate-100 ${selected ? 'text-primary-600' : 'text-slate-500'}`} aria-label={`Inspect ${t.full_name}`}>
                            <Eye className="h-4 w-4" />
                          </button>
                          <button type="button" onClick={() => onEdit(t)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label={`Edit ${t.full_name}`}>
                            <Pencil className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </HorizontalScroller>
        ) : (
          <ul className="grid gap-4 p-4 sm:grid-cols-2 2xl:grid-cols-3">
            {items.map((t) => (
              <li key={t.user_id} className="rounded-xl border border-slate-100 p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={t.full_name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900">{t.full_name}</p>
                    <p className="truncate text-xs text-slate-500">{t.subjects.map((s) => s.subject_name).join(' & ')}</p>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <WorkloadBar count={t.reliefCount} compact />
                  <div className="flex gap-1">
                    <button type="button" onClick={() => onInspect(t.user_id)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label={`Inspect ${t.full_name}`}><Eye className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onEdit(t)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label={`Edit ${t.full_name}`}><Pencil className="h-4 w-4" /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="border-t border-slate-100 bg-slate-50/60">
          <Pagination page={safePage} pageCount={pageCount} onChange={setPage} total={filtered.length} pageSize={PAGE_SIZE} itemLabel="teachers" />
        </div>
      </div>
    </div>
  );
}
