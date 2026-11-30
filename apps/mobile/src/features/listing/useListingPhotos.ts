import type { ListingDraft } from '@bairho/shared';
import { useState } from 'react';

import { pickDocumentImage, PermissionDeniedError, type PickSource } from '@/features/verification/pick-image';

import { PAPER_LABEL, PHOTO_SLOT_LABEL } from './content';
import type { PhotoTarget } from './components/MediaSteps';

export function photoAt(draft: ListingDraft, target: PhotoTarget): string | null {
  if (target.kind === 'photo') return draft.photos[target.slot];
  if (target.kind === 'paper') return draft.papers[target.slot];
  return draft.extraPhotos[target.index] ?? null;
}

export function photoLabel(target: PhotoTarget): string {
  if (target.kind === 'photo') return PHOTO_SLOT_LABEL[target.slot];
  if (target.kind === 'paper') return PAPER_LABEL[target.slot];
  return `Extra photo ${target.index + 1}`;
}

/** Draft patch that puts (or removes, with null) a photo at the target. */
export function setPhoto(draft: ListingDraft, target: PhotoTarget, uri: string | null): Partial<ListingDraft> {
  if (target.kind === 'photo') return { photos: { ...draft.photos, [target.slot]: uri } };
  if (target.kind === 'paper') return { papers: { ...draft.papers, [target.slot]: uri } };
  const extras = [...draft.extraPhotos];
  if (uri) extras[target.index] = uri;
  else extras.splice(target.index, 1);
  return { extraPhotos: extras.filter(Boolean) };
}

/** Camera / gallery picking for listing photos and papers (stored locally only). */
export function useListingPhotos(draft: ListingDraft | null, onChange: (patch: Partial<ListingDraft>) => void) {
  const [error, setError] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState<PhotoTarget | null>(null);

  async function pick(target: PhotoTarget, source: PickSource): Promise<void> {
    if (!draft) return;
    setError(null);
    try {
      const uri = await pickDocumentImage(source, { aspect: target.kind === 'paper' ? [16, 9] : [4, 3] });
      if (uri) onChange(setPhoto(draft, target, uri));
    } catch (err) {
      setError(err instanceof PermissionDeniedError ? err.message : 'Could not open the camera or gallery. Please try again.');
    }
  }

  return {
    error,
    previewing,
    openPreview: setPreviewing,
    closePreview: () => setPreviewing(null),
    take: (target: PhotoTarget) => pick(target, 'camera'),
    choose: (target: PhotoTarget) => pick(target, 'library'),
    remove: (target: PhotoTarget) => {
      if (draft) onChange(setPhoto(draft, target, null));
      setPreviewing(null);
    },
  };
}
