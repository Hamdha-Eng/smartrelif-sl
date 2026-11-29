import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ReliefAssignmentsPage from './ReliefAssignmentsPage';
import DashboardPage from './DashboardPage';
import { resetMockDatabase } from '../../services/mockStore';

describe('Relief Assignments (SRSL-59)', () => {
  beforeEach(() => resetMockDatabase());

  it('ranks candidates with five score pills and assigns the chosen teacher', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={['/relief']}><ReliefAssignmentsPage /></MemoryRouter>);

    const pendingTab = await screen.findByRole('tab', { name: /Pending Relief/ });
    const before = Number(within(pendingTab).getByText(/^\d+$/).textContent);

    await user.click(screen.getAllByRole('button', { name: 'Find Relief' })[0]);
    const options = await screen.findAllByRole('option');
    expect(options.length).toBeGreaterThan(0);
    expect(within(options[0]).getAllByText(/\/ (30|15|10) pts/)).toHaveLength(5);

    await user.click(options[0]);
    await user.click(screen.getByRole('button', { name: 'Confirm & Notify Teacher' }));

    expect(await screen.findByRole('dialog', { name: 'Relief Assigned Successfully' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(await within(screen.getByRole('tab', { name: /Pending Relief/ })).findByText(String(before - 1))).toBeInTheDocument();
  });
});

describe('Dashboard pending widget (SRSL-60)', () => {
  beforeEach(() => resetMockDatabase());

  it('lists pending reliefs with Find Relief buttons', async () => {
    render(<MemoryRouter><DashboardPage /></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: /Pending Relief Assignments/ })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Find Relief' }).length).toBeGreaterThan(0);
  });
});
