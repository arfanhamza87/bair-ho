import { View } from 'react-native';

import { cn } from '@/utils/cn';

import { AppText, type AppTextTone } from './AppText';

export type BadgeStatus =
  | 'available'
  | 'booked'
  | 'maintenance'
  | 'pending'
  | 'confirmed'
  | 'active'
  | 'completed'
  | 'cancelled'
  | 'rejected'
  | 'verified';

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const statusConfig: Record<BadgeStatus, { label: string; tone: Tone }> = {
  available: { label: 'Available', tone: 'success' },
  booked: { label: 'Booked', tone: 'warning' },
  maintenance: { label: 'Maintenance', tone: 'neutral' },
  pending: { label: 'Pending', tone: 'warning' },
  confirmed: { label: 'Confirmed', tone: 'info' },
  active: { label: 'On trip', tone: 'info' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  rejected: { label: 'Rejected', tone: 'danger' },
  verified: { label: 'Verified', tone: 'success' },
};

const toneStyles: Record<Tone, { container: string; dot: string; text: AppTextTone }> = {
  success: { container: 'bg-success-soft', dot: 'bg-success', text: 'success' },
  warning: { container: 'bg-warning-soft', dot: 'bg-warning', text: 'warning' },
  danger: { container: 'bg-danger-soft', dot: 'bg-danger', text: 'danger' },
  info: { container: 'bg-info-soft', dot: 'bg-info', text: 'primary' },
  neutral: { container: 'bg-surface-elevated', dot: 'bg-content-muted', text: 'secondary' },
};

export interface StatusBadgeProps {
  status: BadgeStatus;
  /** Override the default label. */
  label?: string;
  /**
   * Use on top of photos: a solid dark pill so the text stays readable over
   * any image.
   */
  overlay?: boolean;
  className?: string;
}

export function StatusBadge({ status, label, overlay = false, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  const tone = toneStyles[config.tone];
  const text = label ?? config.label;

  return (
    <View
      accessible
      accessibilityLabel={`Status: ${text}`}
      className={cn(
        'flex-row items-center self-start rounded-full px-2.5 py-1',
        overlay ? 'bg-surface/90' : tone.container,
        className,
      )}>
      <View className={cn('mr-1.5 h-1.5 w-1.5 rounded-full', tone.dot)} />
      <AppText variant="caption" weight="semibold" tone={tone.text}>
        {text}
      </AppText>
    </View>
  );
}
