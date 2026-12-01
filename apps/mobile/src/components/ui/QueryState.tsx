import { CloudOff } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { EmptyState } from './EmptyState';
import { LoadingSkeleton } from './LoadingSkeleton';
import { Screen } from './Screen';

/** Standard loading placeholder for a whole screen (optional header stays visible). */
export function LoadingScreen({ header }: { header?: ReactNode }) {
  return (
    <Screen>
      {header}
      <View accessible accessibilityLabel="Loading" accessibilityState={{ busy: true }}>
        <LoadingSkeleton height={96} radius={16} />
        <LoadingSkeleton height={72} radius={12} style={{ marginTop: 20 }} />
        <LoadingSkeleton height={72} radius={12} style={{ marginTop: 12 }} />
        <LoadingSkeleton width="60%" height={18} style={{ marginTop: 20 }} />
      </View>
    </Screen>
  );
}

export interface ErrorStateProps {
  onRetry: () => void;
  title?: string;
  message?: string;
}

/** Shown when data could not be loaded (network/server). Never use "not found" for this. */
export function ErrorState({ onRetry, title = "Couldn't load this", message = 'Check your internet connection and try again.' }: ErrorStateProps) {
  return <EmptyState icon={CloudOff} title={title} message={message} actionLabel="Try again" onAction={onRetry} />;
}

/** Full-screen version of ErrorState (optional header stays visible). */
export function ErrorScreen({ header, ...props }: ErrorStateProps & { header?: ReactNode }) {
  return (
    <Screen>
      {header}
      <ErrorState {...props} />
    </Screen>
  );
}
