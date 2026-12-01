import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { ListingDecision } from '@/features/listings/ListingDecision';
import { AdminStoreProvider, useAdmin } from '@/lib/store';

afterEach(cleanup);

function StatusProbe({ id }: { id: string }) {
  const { lookups } = useAdmin();
  const listing = lookups.listings.get(id);
  return <p data-testid="status">{listing?.status}: {listing?.rejectionReason ?? ''}</p>;
}

function Harness() {
  const { lookups } = useAdmin();
  const listing = lookups.listings.get('bk-101')!;
  return (
    <>
      <ListingDecision listing={listing} ownerVerified={false} />
      <StatusProbe id="bk-101" />
    </>
  );
}

const renderHarness = () =>
  render(
    <AdminStoreProvider>
      <Harness />
    </AdminStoreProvider>,
  );

describe('ListingDecision', () => {
  it('requires a reason before rejecting, then rejects with it', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByRole('button', { name: 'Reject' }));
    const dialog = screen.getByRole('dialog');
    await user.click(screen.getByRole('button', { name: 'Reject listing' }));
    expect(screen.getByText(/Tell the owner what to fix/)).toBeTruthy();
    expect(screen.getByTestId('status').textContent).toContain('pending');

    await user.type(screen.getByLabelText('Reason for the owner'), 'Tax token photo is blurry.');
    await user.click(screen.getByRole('button', { name: 'Reject listing' }));
    expect(dialog.isConnected).toBe(false);
    expect(screen.getByTestId('status').textContent).toBe('rejected: Tax token photo is blurry.');
  });

  it('warns when the owner is not verified and approves on confirm', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(screen.getByText(/identity is still in review/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Approve listing' }));
    expect(screen.getByTestId('status').textContent).toContain('approved');
  });

  it('closes the dialog with Escape without changing anything', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByRole('button', { name: 'Reject' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByTestId('status').textContent).toContain('pending');
  });
});
