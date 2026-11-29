import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SchoolDataManagementPage from './SchoolDataManagementPage';
import { resetMockDatabase } from '../../services/masterDataService';

function renderAt(url) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/registry/:tab" element={<SchoolDataManagementPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('School Data Management (SRSL-37)', () => {
  beforeEach(() => resetMockDatabase());

  it('lists 7 teachers per page with workload bars', async () => {
    renderAt('/registry/teachers');
    expect(await screen.findByText('Showing 1 to 7 of 45 teachers')).toBeInTheDocument();
    expect(screen.getAllByRole('progressbar', { name: 'Weekly relief duties' })).toHaveLength(7);
  });

  it('filters the table by search text', async () => {
    const user = userEvent.setup();
    renderAt('/registry/teachers');
    await screen.findByText('Showing 1 to 7 of 45 teachers');
    await user.type(screen.getByRole('searchbox', { name: 'Search teachers' }), 'Perera');
    expect(await screen.findByText(/Showing 1 to 1 of 1 teachers/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mr. W. K. Perera' })).toBeInTheDocument();
  });

  it('opens the Staff Inspector from the eye button', async () => {
    const user = userEvent.setup();
    renderAt('/registry/teachers');
    await user.click(await screen.findByRole('button', { name: 'Inspect Ms. N. Silva' }));
    const inspector = screen.getByRole('complementary', { name: 'Staff Inspector' });
    expect(within(inspector).getByText('n.silva@colombonat.lk')).toBeInTheDocument();
    expect(within(inspector).getAllByRole('listitem').length).toBeGreaterThanOrEqual(8); // 8 period tiles
  });

  it('validates, then adds a new teacher', async () => {
    const user = userEvent.setup();
    renderAt('/registry/teachers');
    await user.click(await screen.findByRole('button', { name: 'Add New Teacher' }));
    const dialog = screen.getByRole('dialog', { name: 'Add New Teacher' });

    await user.click(within(dialog).getByRole('button', { name: 'Add Teacher' }));
    expect(within(dialog).getByText('Pick at least one subject.')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Full name'), 'Ms. A. Test');
    await user.type(within(dialog).getByLabelText('Official email'), 'a.test@school.lk');
    await user.type(within(dialog).getByLabelText('Temporary password'), 'Teach2026');
    await user.click(within(dialog).getByRole('button', { name: 'ICT' }));
    await user.click(within(dialog).getByRole('button', { name: 'Grade 10' }));
    await user.click(within(dialog).getByRole('button', { name: 'Add Teacher' }));

    expect(await screen.findByText('Showing 1 to 7 of 46 teachers')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the subjects tab', async () => {
    renderAt('/registry/subjects');
    expect(await screen.findByText('Combined Maths')).toBeInTheDocument();
  });
});
