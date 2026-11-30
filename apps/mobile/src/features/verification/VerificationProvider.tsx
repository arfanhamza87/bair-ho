import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useReducer, useRef, type ReactNode } from 'react';

import {
  INITIAL_VERIFICATION,
  verificationReducer,
  type DocumentKey,
  type VerificationState,
} from './model';

/** Device-local only: document photos never leave the phone in this preview. */
export const VERIFICATION_STORAGE_KEY = 'bairho.verification.v1';

interface VerificationContextValue {
  state: VerificationState;
  setDocument: (key: DocumentKey, uri: string | null) => void;
  submit: () => void;
  /** DEVELOPMENT ONLY: simulate the admin review result. */
  simulateApprove: () => void;
  simulateReject: (reason: string) => void;
  reset: () => void;
}

const VerificationContext = createContext<VerificationContextValue | null>(null);

type Hydrate = { type: 'hydrate'; state: VerificationState };

function reducer(state: VerificationState, action: Parameters<typeof verificationReducer>[1] | Hydrate) {
  return action.type === 'hydrate' ? action.state : verificationReducer(state, action);
}

export function VerificationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_VERIFICATION);
  const hydrated = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(VERIFICATION_STORAGE_KEY)
      .then((saved) => {
        if (saved) dispatch({ type: 'hydrate', state: { ...INITIAL_VERIFICATION, ...JSON.parse(saved) } });
      })
      .catch(() => undefined)
      .finally(() => {
        hydrated.current = true;
      });
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    AsyncStorage.setItem(VERIFICATION_STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
  }, [state]);

  const now = () => new Date().toISOString();
  const value: VerificationContextValue = {
    state,
    setDocument: (key, uri) => dispatch({ type: 'setDocument', key, uri }),
    submit: () => dispatch({ type: 'submit', at: now() }),
    simulateApprove: () => dispatch({ type: 'approve', at: now() }),
    simulateReject: (reason) => dispatch({ type: 'reject', at: now(), reason }),
    reset: () => dispatch({ type: 'reset' }),
  };

  return <VerificationContext value={value}>{children}</VerificationContext>;
}

export function useVerification(): VerificationContextValue {
  const context = use(VerificationContext);
  if (!context) throw new Error('useVerification must be used inside <VerificationProvider>');
  return context;
}
