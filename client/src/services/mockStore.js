/**
 * One in-memory "database" shared by every mock service, so a change made on
 * one screen (e.g. saving attendance) shows up on the others, as it would with
 * the real backend.
 */
import { createMockDatabase } from './mockData';

let mockDb = null;

export const db = () => (mockDb ??= createMockDatabase());

/** For tests: start each test with fresh sample data. */
export function resetMockDatabase(referenceDate) {
  mockDb = createMockDatabase(referenceDate);
}

// Short delay so loading states are visible and behave like a real network.
export const delay = (ms = 250) =>
  new Promise((r) => setTimeout(r, import.meta.env.MODE === 'test' ? 0 : ms));

// structuredClone stops screens from mutating the "database" by accident.
export const clone = (value) => structuredClone(value);
