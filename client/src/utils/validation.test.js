import { describe, expect, it } from 'vitest';
import { validateClass, validateSubject, validateTeacher } from './validation';

const valid = { full_name: 'Ms. A. Perera', email: 'a@school.lk', password: 'Teach2026', grades_taught: ['6'], subject_ids: [1] };

describe('validateTeacher', () => {
  it('accepts a complete form', () => expect(validateTeacher(valid)).toEqual({}));

  it('flags every missing field', () => {
    const e = validateTeacher({ full_name: '', email: 'x', password: 'short', grades_taught: [], subject_ids: [] });
    expect(Object.keys(e).sort()).toEqual(['email', 'full_name', 'grades_taught', 'password', 'subject_ids']);
  });

  it('rejects a duplicate email, case-insensitively, but not the teacher’s own', () => {
    const existing = [{ user_id: 9, email: 'A@school.lk' }];
    expect(validateTeacher(valid, { existingTeachers: existing }).email).toMatch(/already/);
    expect(validateTeacher(valid, { existingTeachers: existing, isEdit: true, editingId: 9 })).toEqual({});
  });

  it('does not require a password when editing', () => {
    expect(validateTeacher({ ...valid, password: '' }, { isEdit: true })).toEqual({});
  });
});

describe('validateSubject', () => {
  it('rejects a duplicate name', () => {
    expect(validateSubject({ subject_name: 'ict', subject_group: 'Tech' }, { existingSubjects: [{ subject_id: 1, subject_name: 'ICT' }] }).subject_name).toMatch(/exists/);
  });
});

describe('validateClass', () => {
  it('rejects a duplicate grade + section', () => {
    expect(validateClass({ grade: 10, section: 'a' }, { existingClasses: [{ class_id: 1, grade: 10, section: 'A' }] }).section).toMatch(/exists/);
  });
  it('rejects a bad section', () => {
    expect(validateClass({ grade: 10, section: '1' }).section).toBeDefined();
  });
});
