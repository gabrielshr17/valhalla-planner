import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Header } from '../../components/Header';
import { fmtMonthYear } from '../../utils';

const base = {
  year: 2026, month: 5, sagaCollapsed: false,
  onPrev: vi.fn(), onNext: vi.fn(), onToday: vi.fn(),
  onNewRaid: vi.fn(), onToggleSaga: vi.fn(),
};

// ══════════════════════════════════════════════
//  Header
//  Validates: the app title is visible, the month
//  display shows the correct month/year string,
//  navigation buttons call the correct handlers,
//  the "New Raid" button opens the create modal,
//  and the Saga toggle button reports its state.
// ══════════════════════════════════════════════
describe('Header', () => {
  const user = userEvent.setup();

  beforeEach(() => vi.clearAllMocks());

  it('renders the app title', () => {
    render(<Header {...base} />);
    expect(screen.getByText(/Valhalla Planner/i)).toBeInTheDocument();
  });

  it('displays the current month and year', () => {
    render(<Header {...base} />);
    // Use fmtMonthYear to avoid locale-dependent hardcoding
    expect(screen.getByTestId('month-display')).toHaveTextContent(fmtMonthYear(2026, 5));
  });

  it('calls onPrev when the "previous month" button is clicked', async () => {
    const onPrev = vi.fn();
    render(<Header {...base} onPrev={onPrev} />);
    await user.click(screen.getByTestId('prev-month'));
    expect(onPrev).toHaveBeenCalledOnce();
  });

  it('calls onNext when the "next month" button is clicked', async () => {
    const onNext = vi.fn();
    render(<Header {...base} onNext={onNext} />);
    await user.click(screen.getByTestId('next-month'));
    expect(onNext).toHaveBeenCalledOnce();
  });

  it('calls onToday when the Midgard button is clicked', async () => {
    const onToday = vi.fn();
    render(<Header {...base} onToday={onToday} />);
    await user.click(screen.getByTestId('today-btn'));
    expect(onToday).toHaveBeenCalledOnce();
  });

  it('calls onNewRaid when the "New Raid" button is clicked', async () => {
    const onNewRaid = vi.fn();
    render(<Header {...base} onNewRaid={onNewRaid} />);
    await user.click(screen.getByTestId('new-raid-btn'));
    expect(onNewRaid).toHaveBeenCalledOnce();
  });

  it('calls onToggleSaga when the Saga button is clicked', async () => {
    const onToggleSaga = vi.fn();
    render(<Header {...base} onToggleSaga={onToggleSaga} />);
    await user.click(screen.getByTestId('saga-toggle-btn'));
    expect(onToggleSaga).toHaveBeenCalledOnce();
  });

  it('shows the open-book icon when saga is not collapsed', () => {
    render(<Header {...base} sagaCollapsed={false} />);
    expect(screen.getByTestId('saga-toggle-btn')).toHaveTextContent('📕');
  });

  it('shows the closed-book icon when saga is collapsed', () => {
    render(<Header {...base} sagaCollapsed={true} />);
    expect(screen.getByTestId('saga-toggle-btn')).toHaveTextContent('📖');
  });

  it('renders the correct label at a year boundary (Dec 2025)', () => {
    render(<Header {...base} year={2025} month={11} />);
    expect(screen.getByTestId('month-display')).toHaveTextContent(fmtMonthYear(2025, 11));
  });
});
