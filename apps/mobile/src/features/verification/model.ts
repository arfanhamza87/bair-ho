/**
 * Identity verification state (frontend preview). Documents are local photo URIs
 * that never leave the phone; review results are SIMULATED in development.
 * The real flow (private Supabase storage + admin review) comes later.
 */
export type DocumentKey = 'nidFront' | 'nidBack' | 'licenceFront' | 'licenceBack' | 'selfie';
export const ALL_DOCUMENTS: readonly DocumentKey[] = ['nidFront', 'nidBack', 'licenceFront', 'licenceBack', 'selfie'];

export type VerificationStep = 'nid' | 'licence' | 'selfie';

export const STEP_DOCUMENTS: Record<VerificationStep, readonly DocumentKey[]> = {
  nid: ['nidFront', 'nidBack'],
  licence: ['licenceFront', 'licenceBack'],
  selfie: ['selfie'],
};

export const DOCUMENT_LABEL: Record<DocumentKey, string> = {
  nidFront: 'NID front',
  nidBack: 'NID back',
  licenceFront: 'Licence front',
  licenceBack: 'Licence back',
  selfie: 'Selfie',
};

export const STEP_TITLE: Record<VerificationStep, string> = {
  nid: 'National ID (NID)',
  licence: 'Driving licence',
  selfie: 'Profile photo',
};

/** draft = collecting documents (also after a rejection); the rest are review states. */
export type StoredStatus = 'draft' | 'pending' | 'verified' | 'rejected';

export interface VerificationState {
  status: StoredStatus;
  documents: Record<DocumentKey, string | null>;
  submittedAt: string | null;
  reviewedAt: string | null;
  /** Shown after a rejection until the user resubmits. */
  rejectionReason: string | null;
}

export type VerificationAction =
  | { type: 'setDocument'; key: DocumentKey; uri: string | null }
  | { type: 'submit'; at: string }
  | { type: 'approve'; at: string }
  | { type: 'reject'; at: string; reason: string }
  | { type: 'reset' };

export const INITIAL_VERIFICATION: VerificationState = {
  status: 'draft',
  documents: { nidFront: null, nidBack: null, licenceFront: null, licenceBack: null, selfie: null },
  submittedAt: null,
  reviewedAt: null,
  rejectionReason: null,
};

export function isComplete(documents: VerificationState['documents']): boolean {
  return ALL_DOCUMENTS.every((key) => Boolean(documents[key]));
}

export function stepComplete(documents: VerificationState['documents'], step: VerificationStep): boolean {
  return STEP_DOCUMENTS[step].every((key) => Boolean(documents[key]));
}

/** Documents can be changed only before submitting, or after a rejection. */
export function canEdit(state: VerificationState): boolean {
  return state.status === 'draft' || state.status === 'rejected';
}

export function verificationReducer(state: VerificationState, action: VerificationAction): VerificationState {
  switch (action.type) {
    case 'setDocument':
      if (!canEdit(state)) return state;
      // Changing a document after a rejection starts a new draft (reason kept for reference).
      return { ...state, status: 'draft', documents: { ...state.documents, [action.key]: action.uri } };
    case 'submit':
      if (!canEdit(state) || !isComplete(state.documents)) return state;
      return { ...state, status: 'pending', submittedAt: action.at, reviewedAt: null, rejectionReason: null };
    case 'approve':
      if (state.status !== 'pending') return state;
      return { ...state, status: 'verified', reviewedAt: action.at };
    case 'reject':
      if (state.status !== 'pending') return state;
      return { ...state, status: 'rejected', reviewedAt: action.at, rejectionReason: action.reason };
    case 'reset':
      return INITIAL_VERIFICATION;
    default:
      return state;
  }
}

/** What the user sees: not started / in progress / pending / verified / rejected. */
export type DisplayStatus = 'not_started' | 'in_progress' | 'pending' | 'verified' | 'rejected';

export function displayStatus(state: VerificationState): DisplayStatus {
  if (state.status !== 'draft') return state.status;
  return ALL_DOCUMENTS.some((key) => state.documents[key]) ? 'in_progress' : 'not_started';
}
