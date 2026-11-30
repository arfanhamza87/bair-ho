import { Image } from 'expo-image';
import {
  BadgeCheck,
  Camera,
  ChevronRight,
  CircleX,
  Hourglass,
  IdCard,
  ImagePlus,
  Info,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  X,
  type LucideIcon,
} from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { AppText, Button, PrimaryButton, SecondaryButton } from '@/components/ui';
import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import {
  canEdit,
  displayStatus,
  DOCUMENT_LABEL,
  isComplete,
  STEP_DOCUMENTS,
  STEP_TITLE,
  stepComplete,
  type DisplayStatus,
  type DocumentKey,
  type VerificationState,
  type VerificationStep,
} from '../model';

const STEP_ICON: Record<VerificationStep, LucideIcon> = { nid: IdCard, licence: BadgeCheck, selfie: ScanFace };
const STEP_HINT: Record<VerificationStep, string> = {
  nid: 'Front and back of your national ID card',
  licence: 'Front and back of your motorcycle driving licence',
  selfie: 'A clear photo of your face to match your ID',
};

const STATUS_COPY: Record<DisplayStatus, { title: string; message: string; icon: LucideIcon; tone: 'muted' | 'warning' | 'success' | 'danger' }> = {
  not_started: { title: 'Not verified yet', message: 'Add your NID, driving licence and a selfie. You need this before your first ride.', icon: ShieldCheck, tone: 'muted' },
  in_progress: { title: 'Almost there', message: 'Finish adding your documents, then submit them for review.', icon: ShieldCheck, tone: 'muted' },
  pending: { title: 'Verification pending', message: 'We are reviewing your documents. This usually takes less than a day.', icon: Hourglass, tone: 'warning' },
  verified: { title: 'You are verified', message: 'Your identity and driving licence are verified. You are ready to ride.', icon: BadgeCheck, tone: 'success' },
  rejected: { title: 'Verification rejected', message: 'Please replace the documents below and submit again.', icon: CircleX, tone: 'danger' },
};

const TONE_STYLES = {
  muted: { box: 'border-line bg-surface-card', icon: colors.content.secondary, text: 'primary' as const },
  warning: { box: 'border-warning/40 bg-warning-soft', icon: colors.warning.DEFAULT, text: 'warning' as const },
  success: { box: 'border-success/40 bg-success-soft', icon: colors.success.DEFAULT, text: 'success' as const },
  danger: { box: 'border-danger/40 bg-danger-soft', icon: colors.danger.DEFAULT, text: 'danger' as const },
};

/** Honest preview notice shown on every verification screen. */
function PreviewNotice() {
  return (
    <View className="mt-4 flex-row items-start">
      <Info size={14} color={colors.content.muted} style={{ marginTop: 2 }} />
      <AppText variant="caption" tone="muted" className="ml-2 flex-1">
        Preview: photos stay on this phone and are not uploaded. Real verification by the BairHo team
        comes in a later update.
      </AppText>
    </View>
  );
}

export function VerificationStatusCard({ state }: { state: VerificationState }) {
  const status = displayStatus(state);
  const copy = STATUS_COPY[status];
  const tone = TONE_STYLES[copy.tone];
  const Icon = copy.icon;
  return (
    <View accessible accessibilityLabel={`${copy.title}. ${copy.message}`} className={cn('flex-row items-start rounded-lg border p-4', tone.box)}>
      <View className="h-11 w-11 items-center justify-center rounded-full bg-surface/60">
        <Icon size={22} color={tone.icon} />
      </View>
      <View className="ml-3 flex-1">
        <AppText variant="cardTitle" tone={tone.text}>
          {copy.title}
        </AppText>
        <AppText variant="bodySm" tone="secondary" className="mt-1">
          {copy.message}
        </AppText>
        {status === 'rejected' && state.rejectionReason ? (
          <AppText variant="bodySm" weight="semibold" tone="danger" className="mt-2">
            Reason: {state.rejectionReason}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

export interface VerificationOverviewProps {
  state: VerificationState;
  onOpenStep: (step: VerificationStep) => void;
  onSubmit: () => void;
  onBack: () => void;
  /** Development-only review simulation; omit in production. */
  devTools?: { onApprove: () => void; onReject: () => void; onReset: () => void };
}

export function VerificationOverviewView({ state, onOpenStep, onSubmit, onBack, devTools }: VerificationOverviewProps) {
  const insets = useSafeAreaInsets();
  const editable = canEdit(state);
  const ready = editable && isComplete(state.documents);

  return (
    <ScrollView
      className="flex-1 bg-surface"
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}>
      <CustomHeader title="Identity verification" subtitle="Required before your first ride" showBack onBack={onBack} />
      <VerificationStatusCard state={state} />

      <View className="mt-6" style={{ gap: 10 }}>
        {(['nid', 'licence', 'selfie'] as const).map((step) => {
          const Icon = STEP_ICON[step];
          const done = stepComplete(state.documents, step);
          return (
            <Pressable
              key={step}
              onPress={() => onOpenStep(step)}
              accessibilityRole="button"
              accessibilityLabel={`${STEP_TITLE[step]}: ${done ? 'added' : 'not added'}`}
              className="flex-row items-center rounded-lg border border-line bg-surface-card p-4">
              <View className={cn('h-11 w-11 items-center justify-center rounded-full', done ? 'bg-success-soft' : 'bg-surface-elevated')}>
                <Icon size={20} color={done ? colors.success.DEFAULT : colors.content.secondary} />
              </View>
              <View className="ml-3 flex-1">
                <AppText variant="cardTitle">{STEP_TITLE[step]}</AppText>
                <AppText variant="caption" className="mt-0.5">
                  {done ? 'Added' : STEP_HINT[step]}
                </AppText>
              </View>
              {done ? <BadgeCheck size={18} color={colors.success.DEFAULT} /> : <ChevronRight size={18} color={colors.content.muted} />}
            </Pressable>
          );
        })}
      </View>

      {editable ? (
        <PrimaryButton
          label={state.status === 'rejected' ? 'Submit again' : 'Submit for verification'}
          disabled={!ready}
          onPress={onSubmit}
          className="mt-6"
        />
      ) : null}

      <PreviewNotice />

      {devTools ? (
        <View className="mt-6 rounded-lg border border-dashed border-line-strong p-4">
          <AppText variant="overline" tone="muted">
            Development only: simulate review
          </AppText>
          <View className="mt-3 flex-row" style={{ gap: 8 }}>
            <Button size="sm" variant="secondary" label="Approve" onPress={devTools.onApprove} disabled={state.status !== 'pending'} className="flex-1" />
            <Button size="sm" variant="destructive" label="Reject" onPress={devTools.onReject} disabled={state.status !== 'pending'} className="flex-1" />
          </View>
          <Button size="sm" variant="ghost" label="Reset verification" onPress={devTools.onReset} className="mt-2" />
        </View>
      ) : null}
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// Upload step
// ---------------------------------------------------------------------------

export interface DocumentUploadProps {
  step: VerificationStep;
  state: VerificationState;
  onTakePhoto: (key: DocumentKey) => void;
  onChooseFromGallery: (key: DocumentKey) => void;
  onPreview: (key: DocumentKey) => void;
  onDone: () => void;
  onBack: () => void;
  error?: string | null;
}

const TIPS: Record<VerificationStep, string[]> = {
  nid: ['Place the card on a dark, flat surface', 'All four corners visible, no glare', 'Text must be sharp and readable'],
  licence: ['Use your motorcycle (or motorcycle + car) licence', 'All four corners visible, no glare', 'Licence must not be expired'],
  selfie: ['Face the camera in good light', 'No sunglasses, cap or helmet', 'Only you in the photo'],
};

export function DocumentUploadView({ step, state, onTakePhoto, onChooseFromGallery, onPreview, onDone, onBack, error }: DocumentUploadProps) {
  const insets = useSafeAreaInsets();
  const editable = canEdit(state);
  const keys = STEP_DOCUMENTS[step];
  const done = stepComplete(state.documents, step);

  return (
    <ScrollView
      className="flex-1 bg-surface"
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}>
      <CustomHeader title={STEP_TITLE[step]} subtitle={STEP_HINT[step]} showBack onBack={onBack} />

      <View className="rounded-lg border border-line bg-surface-card p-4">
        {TIPS[step].map((tip) => (
          <View key={tip} className="flex-row items-center py-1">
            <View className="h-1.5 w-1.5 rounded-full bg-accent" />
            <AppText variant="bodySm" tone="secondary" className="ml-3">
              {tip}
            </AppText>
          </View>
        ))}
      </View>

      {!editable ? (
        <AppText variant="bodySm" tone="warning" className="mt-4">
          Documents are locked while they are under review or verified.
        </AppText>
      ) : null}
      {error ? (
        <AppText variant="bodySm" tone="danger" accessibilityLiveRegion="polite" className="mt-4">
          {error}
        </AppText>
      ) : null}

      <View className="mt-5" style={{ gap: 16 }}>
        {keys.map((key) => {
          const uri = state.documents[key];
          return (
            <View key={key}>
              <AppText variant="bodySm" weight="bold" className="mb-2">
                {DOCUMENT_LABEL[key]}
              </AppText>
              {uri ? (
                <Pressable
                  onPress={() => onPreview(key)}
                  accessibilityRole="imagebutton"
                  accessibilityLabel={`${DOCUMENT_LABEL[key]} photo added. Open preview`}
                  className="overflow-hidden rounded-lg border border-success/50"
                  style={{ aspectRatio: key === 'selfie' ? 1 : 16 / 10 }}>
                  <Image source={{ uri }} contentFit="cover" style={{ width: '100%', height: '100%' }} />
                  <View className="absolute bottom-2 right-2 flex-row items-center rounded-full bg-surface/90 px-3 py-1">
                    <BadgeCheck size={14} color={colors.success.DEFAULT} />
                    <AppText variant="caption" tone="success" className="ml-1">
                      Added · tap to preview
                    </AppText>
                  </View>
                </Pressable>
              ) : (
                <View
                  className="items-center justify-center rounded-lg border border-dashed border-line-strong bg-surface-card p-5"
                  style={{ aspectRatio: key === 'selfie' ? 1.6 : 16 / 10 }}>
                  {key === 'selfie' ? <ScanFace size={32} color={colors.content.muted} /> : <IdCard size={32} color={colors.content.muted} />}
                  <View className="mt-4 w-full flex-row" style={{ gap: 8 }}>
                    <Button size="sm" variant="primary" label="Take photo" leftIcon={Camera} disabled={!editable} onPress={() => onTakePhoto(key)} className="flex-1" />
                    <Button size="sm" variant="secondary" label="Gallery" leftIcon={ImagePlus} disabled={!editable} onPress={() => onChooseFromGallery(key)} className="flex-1" />
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </View>

      <PrimaryButton label={done ? 'Done' : 'Add the photos above'} disabled={!done} onPress={onDone} className="mt-6" />
      <PreviewNotice />
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// Preview
// ---------------------------------------------------------------------------

export interface DocumentPreviewProps {
  label: string;
  uri: string;
  editable: boolean;
  onRetake: () => void;
  onReplaceFromGallery: () => void;
  onRemove: () => void;
  onClose: () => void;
}

export function DocumentPreviewView({ label, uri, editable, onRetake, onReplaceFromGallery, onRemove, onClose }: DocumentPreviewProps) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-black" style={{ paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 16) }}>
      <View className="flex-row items-center justify-between px-5">
        <AppText variant="cardTitle">{label}</AppText>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close preview" hitSlop={8} className="h-11 w-11 items-center justify-center rounded-full bg-surface/80">
          <X size={22} color={colors.content.DEFAULT} />
        </Pressable>
      </View>
      <View className="flex-1 items-center justify-center px-3">
        <Image source={{ uri }} accessibilityLabel={`${label} photo`} contentFit="contain" style={{ width: '100%', height: '100%' }} />
      </View>
      {editable ? (
        <View className="px-5" style={{ gap: 8 }}>
          <View className="flex-row" style={{ gap: 8 }}>
            <SecondaryButton label="Retake" leftIcon={RefreshCw} onPress={onRetake} className="flex-1" />
            <SecondaryButton label="Gallery" leftIcon={ImagePlus} onPress={onReplaceFromGallery} className="flex-1" />
          </View>
          <Button variant="destructive" label="Remove photo" onPress={onRemove} />
        </View>
      ) : (
        <AppText variant="caption" tone="muted" className="px-5 text-center">
          Locked while under review or verified.
        </AppText>
      )}
    </View>
  );
}
