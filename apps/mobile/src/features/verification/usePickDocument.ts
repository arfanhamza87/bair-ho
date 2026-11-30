import { useState } from 'react';

import type { DocumentKey } from './model';
import { pickDocumentImage, PermissionDeniedError, type PickSource } from './pick-image';
import { useVerification } from './VerificationProvider';

/** Pick a photo for a document slot and store it (locally) in verification state. */
export function usePickDocument() {
  const { setDocument } = useVerification();
  const [error, setError] = useState<string | null>(null);

  async function pick(key: DocumentKey, source: PickSource): Promise<boolean> {
    setError(null);
    try {
      const uri = await pickDocumentImage(source, { selfie: key === 'selfie' });
      if (!uri) return false;
      setDocument(key, uri);
      return true;
    } catch (err) {
      setError(err instanceof PermissionDeniedError ? err.message : 'Could not open the camera or gallery. Please try again.');
      return false;
    }
  }

  return { pick, error };
}
