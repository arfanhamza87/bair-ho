import { BIKE_PHOTO_SLOTS, LISTING_RULES, PAPER_SLOTS, REQUIRED_PAPERS, type BikePhotoSlot, type PaperSlot } from '@bairho/shared';
import { Image } from 'expo-image';
import { Camera, FileText, Gauge, ImagePlus, Motorbike, Wrench, type LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { AppText, Button, CustomInput, PhotoUploadTile } from '@/components/ui';

import { PAPER_LABEL, PHOTO_SLOT_LABEL } from '../content';
import type { StepProps } from './BasicsSteps';
import { FieldError } from './FormParts';

/** Which picture a camera/gallery/preview action is for. */
export type PhotoTarget =
  | { kind: 'photo'; slot: BikePhotoSlot }
  | { kind: 'paper'; slot: PaperSlot }
  | { kind: 'extra'; index: number };

export interface PhotoActions {
  onTakePhoto: (target: PhotoTarget) => void;
  onChooseFromGallery: (target: PhotoTarget) => void;
  onPreview: (target: PhotoTarget) => void;
  /** Camera / permission error to show. */
  photoError?: string | null;
}

const SLOT_ICON: Record<BikePhotoSlot, LucideIcon> = {
  front: Motorbike,
  back: Motorbike,
  left: Motorbike,
  right: Motorbike,
  dashboard: Gauge,
  engine: Wrench,
};

function PreviewNote() {
  return (
    <AppText variant="caption" tone="muted" className="mt-4">
      Preview: photos stay on this phone and are not uploaded yet.
    </AppText>
  );
}

export function PhotosStep({ draft, errors, onTakePhoto, onChooseFromGallery, onPreview, photoError }: StepProps & PhotoActions) {
  const added = BIKE_PHOTO_SLOTS.filter((slot) => draft.photos[slot]).length;
  const canAddExtra = draft.extraPhotos.length < LISTING_RULES.maxExtraPhotos;
  return (
    <View>
      <AppText variant="bodySm" tone="secondary">
        {added} of {BIKE_PHOTO_SLOTS.length} required photos added. Shoot in daylight with the whole bike in the frame.
      </AppText>
      <FieldError message={photoError ?? undefined} />

      <View className="mt-4 flex-row flex-wrap justify-between" style={{ rowGap: 14 }}>
        {BIKE_PHOTO_SLOTS.map((slot) => (
          <View key={slot} style={{ width: '48%' }}>
            <PhotoUploadTile
              compact
              label={PHOTO_SLOT_LABEL[slot]}
              uri={draft.photos[slot]}
              icon={SLOT_ICON[slot]}
              onTakePhoto={() => onTakePhoto({ kind: 'photo', slot })}
              onChooseFromGallery={() => onChooseFromGallery({ kind: 'photo', slot })}
              onPreview={() => onPreview({ kind: 'photo', slot })}
            />
          </View>
        ))}
      </View>
      <FieldError message={errors.photos} />

      <AppText variant="cardTitle" className="mt-7">
        Extra photos (optional)
      </AppText>
      <AppText variant="caption" className="mt-0.5">
        Up to {LISTING_RULES.maxExtraPhotos}, e.g. tyres, seat or accessories.
      </AppText>
      <View className="mt-3 flex-row flex-wrap" style={{ gap: 10 }}>
        {draft.extraPhotos.map((uri, index) => (
          <Pressable
            key={uri}
            onPress={() => onPreview({ kind: 'extra', index })}
            accessibilityRole="imagebutton"
            accessibilityLabel={`Extra photo ${index + 1}. Open preview`}
            className="h-20 w-20 overflow-hidden rounded-md border border-line">
            <Image source={{ uri }} contentFit="cover" style={{ width: '100%', height: '100%' }} />
          </Pressable>
        ))}
      </View>
      {canAddExtra ? (
        <View className="mt-3 flex-row" style={{ gap: 8 }}>
          <Button
            size="sm"
            variant="secondary"
            label="Take extra photo"
            leftIcon={Camera}
            onPress={() => onTakePhoto({ kind: 'extra', index: draft.extraPhotos.length })}
            className="flex-1"
          />
          <Button
            size="sm"
            variant="secondary"
            label="Add from gallery"
            leftIcon={ImagePlus}
            onPress={() => onChooseFromGallery({ kind: 'extra', index: draft.extraPhotos.length })}
            className="flex-1"
          />
        </View>
      ) : null}
      <PreviewNote />
    </View>
  );
}

export function RegistrationStep({ draft, errors, onChange, onTakePhoto, onChooseFromGallery, onPreview, photoError }: StepProps & PhotoActions) {
  return (
    <View>
      <CustomInput
        label="Registration number"
        placeholder="e.g. DHAKA METRO-LA-12-3456"
        value={draft.registrationNumber}
        onChangeText={(registrationNumber) => onChange({ registrationNumber })}
        error={errors.registrationNumber}
        autoCapitalize="characters"
        maxLength={30}
        hint="Exactly as printed on your BRTA papers."
      />
      <FieldError message={photoError ?? undefined} />

      <View className="mt-6" style={{ gap: 16 }}>
        {PAPER_SLOTS.map((slot) => (
          <PhotoUploadTile
            key={slot}
            label={PAPER_LABEL[slot]}
            uri={draft.papers[slot]}
            icon={FileText}
            aspectRatio={16 / 9}
            onTakePhoto={() => onTakePhoto({ kind: 'paper', slot })}
            onChooseFromGallery={() => onChooseFromGallery({ kind: 'paper', slot })}
            onPreview={() => onPreview({ kind: 'paper', slot })}
          />
        ))}
      </View>
      <FieldError message={errors.papers} />
      <AppText variant="caption" tone="muted" className="mt-4">
        Required: {REQUIRED_PAPERS.map((slot) => PAPER_LABEL[slot].toLowerCase()).join(', ')}. BairHo staff also check the
        original papers in person. Preview: nothing is uploaded yet.
      </AppText>
    </View>
  );
}
