import type Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps } from 'react';

import { EmptyState } from '@/components/ui';

interface SignInPromptProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  message: string;
}

/** Shown on screens that need an account when the user is browsing as a guest. */
export function SignInPrompt({ icon, title, message }: SignInPromptProps) {
  return (
    <EmptyState
      icon={icon}
      title={title}
      message={message}
      actionLabel="Sign in with phone"
      onAction={() => router.push('/sign-in')}
    />
  );
}
