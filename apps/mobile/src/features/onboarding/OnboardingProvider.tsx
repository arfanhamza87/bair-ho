import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { loadOnboardingCompleted, saveOnboardingCompleted } from './storage';

interface OnboardingState {
  /** True until the saved flag has been read from the device. */
  isLoading: boolean;
  completed: boolean;
  complete: () => Promise<void>;
  /** Development helper: show onboarding again. */
  reset: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingState | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let active = true;
    loadOnboardingCompleted().then((saved) => {
      if (!active) return;
      setCompleted(saved);
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const value: OnboardingState = {
    isLoading,
    completed,
    complete: async () => {
      setCompleted(true);
      await saveOnboardingCompleted(true);
    },
    reset: async () => {
      setCompleted(false);
      await saveOnboardingCompleted(false);
    },
  };

  return <OnboardingContext value={value}>{children}</OnboardingContext>;
}

export function useOnboarding(): OnboardingState {
  const context = use(OnboardingContext);
  if (!context) throw new Error('useOnboarding must be used inside <OnboardingProvider>');
  return context;
}
