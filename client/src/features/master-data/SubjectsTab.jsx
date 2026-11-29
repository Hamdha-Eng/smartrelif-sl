import { useMemo, useState } from 'react';
import { Pencil } from 'lucide-react';
import SearchInput from '../../components/ui/SearchInput';
import { EmptyState } from '../../components/ui/States';
import { subjectCode } from '../../utils/timetable';

/** SRSL-98: Subjects & Curriculum registry. */
export default function SubjectsTab({ subjects, teachers, timetable, onEdit }) {
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects
      .map((s) => ({
        ...s,
        teacherCount: teachers.filter((t) => t.subjects.some((ts) => ts.subject_id === s.subject_id)).length,
        weeklyPeriods: timetable.filter((e) => e.subject_id === s.subject_id).length,
      }))
      .filter((s) => !q || `${s.subject_name} ${s.subject_group}`.toLowerCase().includes(q))
      .sort((a, b) => a.subject_group.localeCompare(b.subject_group) || a.subject_name.localeCompare(b.subject_name));
  }, [subjects, teachers, timetable, query]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-4">
        <SearchInput value={query} onChange={setQuery} placeholder="Search subjects or departments" className="max-w-sm" />
      </div>
      {rows.length === 0 ? (
        <EmptyState title="No subjects found" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-primary-50/60 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-5 py-3">Code</th>
                <th scope="col" className="px-4 py-3">Subject</th>
                <th scope="col" className="px-4 py-3">Department</th>
                <th scope="col" className="px-4 py-3">Qualified Teachers</th>
                <th scope="col" className="px-4 py-3">Periods / Week</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((s) => (
                <tr key={s.subject_id} className="hover:bg-slate-50">
                  <td className="px-5 py-3"><span className="rounded-md bg-primary-50 px-2 py-1 font-mono text-xs font-semibold text-primary-700">{subjectCode(s.subject_name)}</span></td>
                  <td className="px-4 py-3 font-medium text-slate-900">{s.subject_name}</td>
                  <td className="px-4 py-3 text-slate-600">{s.subject_group}</td>
                  <td className="px-4 py-3 text-slate-700">{s.teacherCount}</td>
                  <td className="px-4 py-3 text-slate-700">{s.weeklyPeriods}</td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => onEdit(s)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label={`Edit ${s.subject_name}`}>
                      <Pencil className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
