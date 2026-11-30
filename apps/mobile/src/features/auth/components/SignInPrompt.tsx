import { router } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';

import { EmptyState } from '@/components/ui';

interface SignInPromptProps {
  icon: LucideIcon;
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
