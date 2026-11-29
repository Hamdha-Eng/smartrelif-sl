/**
 * Pure filter function for the Teachers Registry, kept outside the component
 * so it can be unit-tested without rendering anything.
 */
export function filterTeachers(teachers, { query = '', department = 'all', grade = 'all', workload = 'all' }) {
  const q = query.trim().toLowerCase();
  return teachers.filter((t) => {
    if (q) {
      const haystack = [t.full_name, t.email, `#${t.user_id}`, ...t.subjects.map((s) => s.subject_name)]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (department !== 'all' && t.department !== department) return false;
    if (grade !== 'all' && !t.grades_taught.map(String).includes(grade)) return false;
    if (workload !== 'all' && t.reliefLevel !== workload) return false;
    return true;
  });
}
