import { ChevronDown } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText } from './AppText';

export interface AccordionProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

/** Tap-to-expand section, used to keep long screens short. */
export function Accordion({ title, subtitle, children, defaultOpen = false, className }: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <View className={cn('rounded-lg border border-line bg-surface-card', className)}>
      <Pressable
        onPress={() => setOpen((value) => !value)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={title}
        className="min-h-14 flex-row items-center px-4 py-3">
        <View className="flex-1">
          <AppText variant="cardTitle">{title}</AppText>
          {subtitle ? (
            <AppText variant="caption" className="mt-0.5">
              {subtitle}
            </AppText>
          ) : null}
        </View>
        <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
          <ChevronDown size={20} color={colors.content.secondary} />
        </View>
      </Pressable>
      {open ? <View className="border-t border-line px-4 pb-2">{children}</View> : null}
    </View>
  );
}
