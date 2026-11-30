import type { LucideIcon } from 'lucide-react-native';
import { Modal, Pressable, View } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText } from './AppText';
import { Button } from './Button';

export interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Use for irreversible actions (cancel booking, delete listing). */
  destructive?: boolean;
  loading?: boolean;
  icon?: LucideIcon;
  /** Information dialog: only the confirm button (e.g. "Got it"). */
  hideCancel?: boolean;
}

export function ConfirmationModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  destructive = false,
  loading = false,
  icon: Icon,
  hideCancel = false,
}: ConfirmationModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={loading ? undefined : onCancel}>
      <View className="flex-1 items-center justify-center px-6">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close dialog"
          onPress={loading ? undefined : onCancel}
          className="absolute inset-0 bg-overlay"
        />
        <View
          accessibilityViewIsModal
          className="w-full max-w-sm rounded-xl border border-line bg-surface-secondary p-6">
          {Icon ? (
            <View
              className={cn(
                'mb-4 h-14 w-14 items-center justify-center rounded-full',
                destructive ? 'bg-danger-soft' : 'bg-accent-soft',
              )}>
              <Icon
                size={26}
                color={destructive ? colors.danger.DEFAULT : colors.accent.DEFAULT}
                strokeWidth={2}
              />
            </View>
          ) : null}
          <AppText variant="section">{title}</AppText>
          <AppText tone="secondary" className="mt-2">
            {message}
          </AppText>
          <View className="mt-6 flex-row">
            {hideCancel ? null : (
              <Button
                variant="secondary"
                label={cancelLabel}
                onPress={onCancel}
                disabled={loading}
                className="mr-3 flex-1"
              />
            )}
            <Button
              variant={destructive ? 'destructive' : 'primary'}
              label={confirmLabel}
              onPress={onConfirm}
              loading={loading}
              className="flex-1"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
