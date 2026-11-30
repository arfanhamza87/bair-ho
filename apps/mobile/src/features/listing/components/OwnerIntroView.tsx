import { formatBDT, ownerEarning, type ListingDraft } from '@bairho/shared';
import {
  BadgeCheck,
  Camera,
  CirclePlus,
  FileCheck,
  HardHat,
  PencilLine,
  ShieldCheck,
  Truck,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';
import { View } from 'react-native';

import { AppText, Button, PrimaryButton } from '@/components/ui';
import { colors } from '@/theme';

const BENEFITS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Wallet, title: 'Earn from idle days', text: 'You set the hourly, daily and monthly price.' },
  { icon: Truck, title: 'We handle handover', text: 'BairHo staff deliver the bike and check renters’ papers.' },
  { icon: HardHat, title: 'Helmets included', text: 'BairHo supplies two helmets with every booking.' },
];

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Camera, title: 'Add your bike', text: 'Model, 6 photos, location, prices and availability.' },
  { icon: FileCheck, title: 'Add your papers', text: 'Registration certificate and tax token, plus your NID verification.' },
  { icon: BadgeCheck, title: 'Get approved', text: 'Our team reviews the listing and may inspect the bike.' },
  { icon: Wallet, title: 'Start earning', text: 'Renters book, you keep 70% of every rental.' },
];

const SAFETY = [
  'Every renter verifies their NID and driving licence.',
  'Papers are checked again in person at handover.',
  'Photos of the bike are taken at pickup and return.',
  'A refundable security deposit is paid on every booking.',
];

export interface OwnerIntroViewProps {
  commissionRate: number;
  /** A draft in progress, to offer "Continue". */
  draft: ListingDraft | null;
  draftTitle?: string;
  onStart: () => void;
  onContinue: () => void;
  onDiscard: () => void;
}

/** "Become an owner" landing screen. */
export function OwnerIntroView({ commissionRate, draft, draftTitle, onStart, onContinue, onDiscard }: OwnerIntroViewProps) {
  const keepPercent = Math.round((1 - commissionRate) * 100);
  return (
    <View>
      <View className="mt-5 rounded-lg border border-accent/40 bg-accent-soft p-5">
        <AppText variant="overline" tone="accent">
          Become a BairHo owner
        </AppText>
        <AppText variant="section" className="mt-2">
          Your motorcycle can earn while you don&apos;t ride it
        </AppText>
        <AppText variant="bodySm" tone="secondary" className="mt-2">
          Example: at {formatBDT(1200)}/day you receive {formatBDT(ownerEarning(1200, commissionRate))} per rental day ({keepPercent}%).
        </AppText>
      </View>

      {draft ? (
        <View className="mt-4 flex-row items-center rounded-lg border border-line bg-surface-card p-4">
          <PencilLine size={20} color={colors.accent.DEFAULT} />
          <View className="ml-3 flex-1">
            <AppText variant="cardTitle">Continue your listing</AppText>
            <AppText variant="caption" numberOfLines={1}>
              {draftTitle ?? 'Draft saved on this phone'}
            </AppText>
          </View>
          <Button size="sm" variant="ghost" label="Discard" accessibilityLabel="Discard draft listing" onPress={onDiscard} />
        </View>
      ) : null}

      <AppText variant="cardTitle" className="mt-7">
        Why list with BairHo
      </AppText>
      <View className="mt-3" style={{ gap: 10 }}>
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <View key={title} className="flex-row items-start rounded-lg border border-line bg-surface-card p-4">
            <Icon size={20} color={colors.accent.DEFAULT} />
            <View className="ml-3 flex-1">
              <AppText variant="bodySm" weight="bold">
                {title}
              </AppText>
              <AppText variant="caption" className="mt-0.5">
                {text}
              </AppText>
            </View>
          </View>
        ))}
      </View>

      <AppText variant="cardTitle" className="mt-7">
        How it works
      </AppText>
      <View className="mt-3">
        {STEPS.map(({ icon: Icon, title, text }, index) => (
          <View key={title} className="flex-row">
            <View className="items-center">
              <View className="h-10 w-10 items-center justify-center rounded-full bg-accent-soft">
                <Icon size={18} color={colors.accent.DEFAULT} />
              </View>
              {index < STEPS.length - 1 ? <View className="w-px flex-1 bg-line" /> : null}
            </View>
            <View className="ml-4 flex-1 pb-5">
              <AppText variant="bodySm" weight="bold">
                {index + 1}. {title}
              </AppText>
              <AppText variant="caption" className="mt-0.5">
                {text}
              </AppText>
            </View>
          </View>
        ))}
      </View>

      <View className="mt-2 rounded-lg border border-line bg-surface-card p-4">
        <View className="flex-row items-center">
          <ShieldCheck size={18} color={colors.success.DEFAULT} />
          <AppText variant="cardTitle" className="ml-2">
            Safety and verification
          </AppText>
        </View>
        {SAFETY.map((line) => (
          <View key={line} className="mt-2 flex-row items-start">
            <View className="mt-1.5 h-1.5 w-1.5 rounded-full bg-success" />
            <AppText variant="bodySm" tone="secondary" className="ml-3 flex-1">
              {line}
            </AppText>
          </View>
        ))}
      </View>

      <PrimaryButton
        label={draft ? 'Continue listing' : 'Start listing'}
        leftIcon={draft ? PencilLine : CirclePlus}
        onPress={draft ? onContinue : onStart}
        className="mt-7"
      />
    </View>
  );
}
