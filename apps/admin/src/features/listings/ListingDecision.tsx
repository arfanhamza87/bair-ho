'use client';

import { CircleCheck, CircleX } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { TextArea } from '@/components/ui/Fields';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { useAdmin } from '@/lib/store';
import type { Listing } from '@/lib/types';

const QUICK_REASONS = [
  'Bike photos are blurry or missing. Please retake all six photos.',
  'Registration papers are unclear. Please upload sharper photos.',
  'Tax token is missing or expired.',
  'The name on the registration does not match your verified identity.',
];

export const MIN_REASON_LENGTH = 10;

/** Approve / Reject buttons with their dialogs. The owner sees the rejection reason in the app. */
export function ListingDecision({ listing, ownerVerified, size = 'md' }: { listing: Listing; ownerVerified: boolean; size?: 'sm' | 'md' }) {
  const { dispatch, lookups } = useAdmin();
  const [mode, setMode] = useState<'approve' | 'reject' | null>(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | undefined>();
  const name = lookups.modelName(listing.modelId);

  const close = () => {
    setMode(null);
    setReason('');
    setError(undefined);
  };

  const submitReject = () => {
    const trimmed = reason.trim();
    if (trimmed.length < MIN_REASON_LENGTH) {
      setError(`Tell the owner what to fix (at least ${MIN_REASON_LENGTH} characters).`);
      return;
    }
    dispatch({ type: 'listing/reject', id: listing.id, reason: trimmed, at: new Date().toISOString() });
    close();
  };

  return (
    <>
      <Button size={size} icon={CircleCheck} onClick={() => setMode('approve')}>
        Approve
      </Button>
      <Button size={size} variant="secondary" icon={CircleX} onClick={() => setMode('reject')}>
        Reject
      </Button>

      <ConfirmDialog
        open={mode === 'approve'}
        title={`Approve ${name}?`}
        message={
          ownerVerified
            ? 'The bike goes live in the app and renters can book it straight away.'
            : 'Heads up: the owner’s identity is still in review. Approving now puts the bike live anyway.'
        }
        confirmLabel="Approve listing"
        tone="primary"
        onConfirm={() => dispatch({ type: 'listing/approve', id: listing.id, at: new Date().toISOString() })}
        onClose={close}
      />

      <Modal
        open={mode === 'reject'}
        title={`Reject ${name}?`}
        description="The owner sees this reason and can fix the listing and submit again."
        onClose={close}
        onSubmit={submitReject}
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Reject listing
            </Button>
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          {QUICK_REASONS.map((text) => (
            <button
              key={text}
              type="button"
              onClick={() => {
                setReason(text);
                setError(undefined);
              }}
              className="rounded-full border border-line-strong px-3 py-1 text-left text-xs text-ink-secondary hover:border-brand hover:text-ink"
            >
              {text}
            </button>
          ))}
        </div>
        <TextArea
          label="Reason for the owner"
          value={reason}
          onChange={(event) => {
            setReason(event.target.value);
            setError(undefined);
          }}
          error={error}
          placeholder="e.g. The tax token photo is missing."
        />
      </Modal>
    </>
  );
}
