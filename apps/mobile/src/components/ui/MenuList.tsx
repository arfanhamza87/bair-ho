import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Children, Fragment, type ReactNode } from 'react';
import { Pressable, Switch, View } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText } from './AppText';

/** A titled card that groups menu rows, with dividers between them. */
export function MenuGroup({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <View className={className}>
      {title ? (
        <AppText variant="overline" tone="muted" className="mb-2 ml-1">
          {title}
        </AppText>
      ) : null}
      <View className="rounded-lg border border-line bg-surface-card">
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 ? <View className="ml-16 border-t border-line" /> : null}
            {row}
          </Fragment>
        ))}
      </View>
    </View>
  );
}

function RowIcon({ icon: Icon, destructive }: { icon: LucideIcon; destructive?: boolean }) {
  return (
    <View className={cn('h-9 w-9 items-center justify-center rounded-full', destructive ? 'bg-danger-soft' : 'bg-surface-elevated')}>
      <Icon size={18} color={destructive ? colors.danger.DEFAULT : colors.content.secondary} />
    </View>
  );
}

export interface MenuRowProps {
  icon: LucideIcon;
  label: string;
  description?: string;
  /** Extra element before the chevron, e.g. a status badge or count. */
  trailing?: ReactNode;
  onPress?: () => void;
  destructive?: boolean;
  /** Hide the chevron (e.g. for rows that don't open a screen). */
  hideChevron?: boolean;
  accessibilityLabel?: string;
}

/** Tappable settings/menu row: icon, label, optional description and trailing element. */
export function MenuRow({
  icon,
  label,
  description,
  trailing,
  onPress,
  destructive,
  hideChevron,
  accessibilityLabel,
}: MenuRowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      className="min-h-14 flex-row items-center px-4 py-3">
      <RowIcon icon={icon} destructive={destructive} />
      <View className="ml-3 flex-1">
        <AppText variant="bodySm" weight="semibold" tone={destructive ? 'danger' : 'primary'}>
          {label}
        </AppText>
        {description ? (
          <AppText variant="caption" className="mt-0.5">
            {description}
          </AppText>
        ) : null}
      </View>
      {trailing ? <View className="ml-2">{trailing}</View> : null}
      {onPress && !hideChevron ? (
        <View className="ml-2">
          <ChevronRight size={18} color={colors.content.muted} />
        </View>
      ) : null}
    </Pressable>
  );
}

export interface SwitchRowProps {
  icon: LucideIcon;
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

/** Menu row with an on/off switch. */
export function SwitchRow({ icon, label, description, value, onValueChange }: SwitchRowProps) {
  return (
    <View className="min-h-14 flex-row items-center px-4 py-3">
      <RowIcon icon={icon} />
      <View className="ml-3 flex-1">
        <AppText variant="bodySm" weight="semibold">
          {label}
        </AppText>
        {description ? (
          <AppText variant="caption" className="mt-0.5">
            {description}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={label}
        trackColor={{ false: colors.line.strong, true: colors.accent.strong }}
        thumbColor={colors.content.DEFAULT}
        ios_backgroundColor={colors.line.strong}
      />
    </View>
  );
}
