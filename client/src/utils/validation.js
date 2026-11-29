/**
 * Form validation, kept outside the components so it can be unit-tested and
 * reused (for example by the CSV import screen). Each function returns an
 * object of { fieldName: 'error message' }; an empty object means valid.
 * The server must still validate: this only gives the admin instant feedback.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateTeacher(values, { existingTeachers = [], isEdit = false, editingId } = {}) {
  const errors = {};
  const name = values.full_name?.trim() ?? '';
  const email = values.email?.trim().toLowerCase() ?? '';

  if (name.length < 3) errors.full_name = 'Enter the teacher’s full name.';

  if (!EMAIL_RE.test(email)) {
    errors.email = 'Enter a valid email address.';
  } else if (
    existingTeachers.some((t) => t.email.toLowerCase() === email && t.user_id !== editingId)
  ) {
    errors.email = 'Another teacher already uses this email.';
  }

  if (!values.subject_ids?.length) errors.subject_ids = 'Pick at least one subject.';
  if (!values.grades_taught?.length) errors.grades_taught = 'Pick at least one grade.';

  if (!isEdit) {
    const pw = values.password ?? '';
    if (pw.length < 8 || !/\d/.test(pw) || !/[A-Za-z]/.test(pw)) {
      errors.password = 'At least 8 characters, with letters and a number.';
    }
  }
  return errors;
}

export function validateSubject(values, { existingSubjects = [], editingId } = {}) {
  const errors = {};
  const name = values.subject_name?.trim() ?? '';
  if (name.length < 2) errors.subject_name = 'Enter a subject name.';
  else if (
    existingSubjects.some(
      (s) => s.subject_name.toLowerCase() === name.toLowerCase() && s.subject_id !== editingId,
    )
  ) {
    errors.subject_name = 'This subject already exists.';
  }
  if (!values.subject_group?.trim()) errors.subject_group = 'Enter a department or group.';
  return errors;
}

export function validateClass(values, { existingClasses = [], editingId } = {}) {
  const errors = {};
  const grade = Number(values.grade);
  const section = values.section?.trim().toUpperCase() ?? '';
  if (!Number.isInteger(grade) || grade < 1 || grade > 13) errors.grade = 'Grade must be 1 to 13.';
  if (!/^[A-Z]{1,2}$/.test(section)) errors.section = 'Use a section letter such as A.';
  if (
    !errors.grade && !errors.section &&
    existingClasses.some(
      (c) => c.grade === grade && c.section.toUpperCase() === section && c.class_id !== editingId,
    )
  ) {
    errors.section = `Grade ${grade}-${section} already exists.`;
  }
  return errors;
}
