import type { Session } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { supabase } from '@/lib/supabase';

import { loadRememberMe, saveRememberMe } from './remember-me';

interface AuthState {
  session: Session | null;
  /** True until the stored session has been read (and the remember-me rule applied). */
  isLoading: boolean;
  /**
   * True while the user is inside the sign-in flow (code verified → success screen).
   * Keeps the auth screens open after the session appears, until the user continues.
   */
  flowActive: boolean;
  beginFlow: () => void;
  endFlow: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [flowActive, setFlowActive] = useState(false);

  useEffect(() => {
    // Fires INITIAL_SESSION first with the stored session (or null), then on every
    // sign-in, sign-out and token refresh. Don't await Supabase calls inside the
    // callback (Supabase docs): deferred work goes through setTimeout.
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'INITIAL_SESSION' && nextSession) {
        setTimeout(async () => {
          const remember = await loadRememberMe();
          if (remember) {
            setSession(nextSession);
            setIsLoading(false);
          } else {
            // "Keep me signed in" was off: end the stored session on app start.
            // SIGNED_OUT below then finishes loading.
            await supabase.auth.signOut({ scope: 'local' });
          }
        }, 0);
        return;
      }

      setSession(nextSession);
      setIsLoading(false);
      if (event === 'SIGNED_OUT') {
        setFlowActive(false);
        void saveRememberMe(true);
        // Drop every cached query so the next user never sees the previous user's data.
        queryClient.clear();
      }
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const value: AuthState = {
    session,
    isLoading,
    flowActive,
    beginFlow: () => setFlowActive(true),
    endFlow: () => setFlowActive(false),
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthState {
  const context = use(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
