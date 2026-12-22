import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { toast } from 'sonner';
import { InlineField } from '@/components/customers/InlineField';

vi.mock('sonner', () => ({
  toast: { error: vi.fn(), success: vi.fn(), info: vi.fn() },
}));

const WARNING =
  'This PAN is verified. Changing or removing it removes the verification. The customer can then verify again, which is a paid check.';

function startEditing(container: HTMLElement) {
  // The pencil button is the only button rendered while not editing
  fireEvent.click(container.querySelector('button')!);
}

function typeValue(value: string) {
  fireEvent.change(screen.getByRole('textbox'), { target: { value } });
}

function clickSave() {
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
}

describe('InlineField', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('asks for confirmation with the warning and does not save until confirmed', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { container } = render(
      <InlineField label="PAN" value="ABCDE1234F" warning={WARNING} onSave={onSave} />
    );

    startEditing(container);
    typeValue('ABCDE1235G');
    clickSave();

    expect(await screen.findByRole('alertdialog')).toBeTruthy();
    expect(screen.getByText(WARNING)).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('opens the confirmation when Enter is pressed', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { container } = render(
      <InlineField label="PAN" value="ABCDE1234F" warning={WARNING} onSave={onSave} />
    );

    startEditing(container);
    typeValue('');
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' });

    expect(await screen.findByRole('alertdialog')).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('saves nothing when cancelled', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { container } = render(
      <InlineField label="PAN" value="ABCDE1234F" warning={WARNING} onSave={onSave} />
    );

    startEditing(container);
    typeValue('ABCDE1235G');
    clickSave();
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(onSave).not.toHaveBeenCalled();
  });

  it('saves the new value when confirmed', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { container } = render(
      <InlineField label="PAN" value="ABCDE1234F" warning={WARNING} onSave={onSave} />
    );

    startEditing(container);
    typeValue('ABCDE1235G');
    clickSave();
    fireEvent.click(await screen.findByRole('button', { name: 'Confirm' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledWith('ABCDE1235G'));
  });

  it('saves directly without a warning when the field is not verified', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { container } = render(<InlineField label="PAN" value="ABCDE1234F" onSave={onSave} />);

    startEditing(container);
    typeValue('ABCDE1235G');
    clickSave();

    await waitFor(() => expect(onSave).toHaveBeenCalledWith('ABCDE1235G'));
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('saves directly when the value is unchanged, even with a warning', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const { container } = render(
      <InlineField label="PAN" value="ABCDE1234F" warning={WARNING} onSave={onSave} />
    );

    startEditing(container);
    clickSave();

    await waitFor(() => expect(onSave).toHaveBeenCalledWith('ABCDE1234F'));
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('shows the server message when saving fails', async () => {
    const onSave = vi
      .fn()
      .mockRejectedValue({ response: { data: { message: 'GSTIN carries a different PAN' } } });
    const { container } = render(<InlineField label="GSTIN" value="" onSave={onSave} />);

    startEditing(container);
    typeValue('29ABCDE1235G1Z5');
    clickSave();

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('GSTIN carries a different PAN')
    );
  });

  it('falls back to "Failed to save" when the error has no server message', async () => {
    const onSave = vi.fn().mockRejectedValue(new Error('network down'));
    const { container } = render(<InlineField label="GSTIN" value="" onSave={onSave} />);

    startEditing(container);
    typeValue('x');
    clickSave();

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Failed to save'));
  });
});
