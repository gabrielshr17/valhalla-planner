import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TaskModal } from '../../components/TaskModal';
import type { Task } from '../../types';

const existingTask: Task = {
  id: 'abc', title: 'Raid the monastery', description: 'Bring gold',
  date: '2026-06-25', priority: 'High', completed: false,
};

// ══════════════════════════════════════════════
//  TaskModal
//  Validates: the create/edit form renders all
//  required fields, enforces validation (title +
//  date are mandatory), allows changing every
//  field, calls onSave with the correct data
//  object, and calls onCancel without saving.
// ══════════════════════════════════════════════
describe('TaskModal — create mode', () => {
  const user = userEvent.setup();
  let onSave: ReturnType<typeof vi.fn>;
  let onCancel: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    onSave   = vi.fn();
    onCancel = vi.fn();
    render(
      <TaskModal mode="create" defaultDate="2026-06-22" onSave={onSave} onCancel={onCancel} />
    );
  });

  it('renders the "Chronicle a Raid" heading', () => {
    expect(screen.getByText(/Chronicle a Raid/i)).toBeInTheDocument();
  });

  it('renders the submit button labeled "Forge the Chronicle"', () => {
    expect(screen.getByTestId('submit-btn')).toHaveTextContent('Forge the Chronicle');
  });

  it('pre-fills the date with the defaultDate prop', () => {
    expect(screen.getByLabelText(/Date of Battle/i)).toHaveValue('2026-06-22');
  });

  it('shows a validation error when submitting with an empty title', async () => {
    await user.click(screen.getByTestId('submit-btn'));
    expect(await screen.findByRole('alert')).toHaveTextContent('A raid must have a name');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('calls onSave with the correct data when the form is valid', async () => {
    await user.type(screen.getByLabelText(/Raid Name/i), 'Storm the gates');
    await user.click(screen.getByTestId('submit-btn'));
    await waitFor(() => expect(onSave).toHaveBeenCalledOnce());
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Storm the gates', date: '2026-06-22' })
    );
  });

  it('includes the selected priority in the saved data', async () => {
    await user.type(screen.getByLabelText(/Raid Name/i), 'Low-key raid');
    // The radio label text for Low priority is "Scout" (see PRIORITY_LABEL constant)
    await user.click(screen.getByLabelText('Scout'));
    await user.click(screen.getByTestId('submit-btn'));
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ priority: 'Low' }))
    );
  });

  it('calls onCancel when the Retreat button is clicked', async () => {
    await user.click(screen.getByText('Retreat'));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('calls onCancel when clicking the ✕ close button', async () => {
    await user.click(screen.getByLabelText('Close'));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});

describe('TaskModal — edit mode', () => {
  const user = userEvent.setup();
  let onSave: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    onSave = vi.fn();
    render(<TaskModal mode="edit" task={existingTask} onSave={onSave} onCancel={vi.fn()} />);
  });

  it('renders the "Edit Chronicle" heading', () => {
    expect(screen.getByText(/Edit Chronicle/i)).toBeInTheDocument();
  });

  it('pre-fills title from the existing task', () => {
    expect(screen.getByLabelText(/Raid Name/i)).toHaveValue('Raid the monastery');
  });

  it('pre-fills description from the existing task', () => {
    expect(screen.getByLabelText(/Chronicle/i)).toHaveValue('Bring gold');
  });

  it('pre-fills date from the existing task', () => {
    expect(screen.getByLabelText(/Date of Battle/i)).toHaveValue('2026-06-25');
  });

  it('submit button is labeled "Update Chronicle"', () => {
    expect(screen.getByTestId('submit-btn')).toHaveTextContent('Update Chronicle');
  });

  it('saves updated title when the user edits it', async () => {
    const input = screen.getByLabelText(/Raid Name/i);
    await user.clear(input);
    await user.type(input, 'New raid name');
    await user.click(screen.getByTestId('submit-btn'));
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ title: 'New raid name' }))
    );
  });
});
