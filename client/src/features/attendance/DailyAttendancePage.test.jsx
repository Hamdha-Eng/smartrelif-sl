import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import DailyAttendancePage from './DailyAttendancePage';
import { resetMockDatabase } from '../../services/mockStore';

const renderPage = () => render(<MemoryRouter initialEntries={['/attendance']}><DailyAttendancePage /></MemoryRouter>);

describe('Daily Attendance (SRSL-51)', () => {
  beforeEach(() => resetMockDatabase());

  it('shows four status buttons per teacher', async () => {
    renderPage();
    const group = await screen.findByRole('radiogroup', { name: 'Attendance for Ms. N. Silva' });
    expect(within(group).getAllByRole('radio').map((r) => r.textContent)).toEqual(['Present', 'Absent', 'Morn Half', 'Aft Half']);
  });

  it('marking a teacher absent opens the red alert with affected periods', async () => {
    const user = userEvent.setup();
    renderPage();
    const group = await screen.findByRole('radiogroup', { name: 'Attendance for Ms. N. Silva' });
    await user.click(within(group).getByRole('radio', { name: 'Absent' }));
    expect(within(group).getByRole('radio', { name: 'Absent' })).toHaveAttribute('aria-checked', 'true');
    const panel = screen.getByRole('region', { name: 'Affected periods for Ms. N. Silva' });
    expect(within(panel).getAllByRole('link', { name: /Find Relief for Period/ }).length).toBeGreaterThan(0);
    expect(screen.getByText(/1 unsaved change/)).toBeInTheDocument();
  });

  it('arrow keys move between statuses', async () => {
    const user = userEvent.setup();
    renderPage();
    const group = await screen.findByRole('radiogroup', { name: 'Attendance for Ms. N. Silva' });
    within(group).getByRole('radio', { name: 'Present' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(within(group).getByRole('radio', { name: 'Absent' })).toHaveAttribute('aria-checked', 'true');
  });

  it('saves the roll call and reports pending reliefs', async () => {
    const user = userEvent.setup();
    renderPage();
    const group = await screen.findByRole('radiogroup', { name: 'Attendance for Ms. N. Silva' });
    await user.click(within(group).getByRole('radio', { name: 'Absent' }));
    await user.click(screen.getByRole('button', { name: 'Save Attendance' }));
    expect(await screen.findByText(/Attendance saved for/)).toBeInTheDocument();
    expect(screen.queryByText(/unsaved change/)).not.toBeInTheDocument();
  });
});
