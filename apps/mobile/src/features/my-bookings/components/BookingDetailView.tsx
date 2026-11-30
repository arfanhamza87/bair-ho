import { formatBDT, refundForCancellation } from '@bairho/shared';
import {
  CalendarCheck,
  CalendarX,
  Clock,
  HardHat,
  Hash,
  MapPin,
  MessageSquareText,
  ShieldCheck,
  Truck,
} from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { Accordion, AppText, Button, Rating, SecondaryButton, StatusBadge } from '@/components/ui';
import { RENTAL_CONDITIONS, SAFETY_REQUIREMENTS, type TermItem } from '@/features/bikes/rental-terms';
import { BikeMiniCard, PERIOD_LABEL, PriceSummary, SummaryRow } from '@/features/booking/components/BookingParts';
import { colors } from '@/theme';
import type { Bike, RentalSettings } from '@/types/bike';
import { formatDateTime, formatDuration } from '@/utils/dates';

import type { BookingTab, MyReview, StoredBooking } from '../model';
import { STATUS_BADGE } from './BookingCard';

function Terms({ items }: { items: readonly TermItem[] }) {
  return (
    <View className="py-2">
      {items.map(({ icon: Icon, text }) => (
        <View key={text} className="flex-row items-start py-1.5">
          <Icon size={16} color={colors.content.secondary} style={{ marginTop: 2 }} />
          <AppText variant="bodySm" tone="secondary" className="ml-3 flex-1">
            {text}
          </AppText>
        </View>
      ))}
    </View>
  );
}

function refundText(booking: StoredBooking): string {
  if (!booking.cancelledAt) return '';
  const refund = refundForCancellation(booking.quote, new Date(booking.pickupAt), new Date(booking.cancelledAt));
  const rule = refund.full ? 'full refund, cancelled 24+ hours before pickup' : '50% of charges, cancelled within 24 hours of pickup';
  return `Refund ${formatBDT(refund.total)} (${rule}; deposit returned in full). Preview: no payment was taken.`;
}

const Divider = () => <View className="border-t border-line" />;

export interface BookingDetailViewProps {
  booking: StoredBooking;
  bike: Bike;
  settings: RentalSettings;
  status: BookingTab;
  /** e.g. "Full Face Pro (M), Open Face City (L)" */
  helmetDescription: string;
  review: MyReview | undefined;
  /** Present only when the booking can be cancelled. */
  onCancel?: () => void;
  /** Present only when the booking can be reviewed. */
  onWriteReview?: () => void;
  onViewBike: () => void;
  onBack: () => void;
}

export function BookingDetailView({
  booking,
  bike,
  settings,
  status,
  helmetDescription,
  review,
  onCancel,
  onWriteReview,
  onViewBike,
  onBack,
}: BookingDetailViewProps) {
  const insets = useSafeAreaInsets();
  const badge = STATUS_BADGE[status];
  const pickupAt = new Date(booking.pickupAt);
  const returnAt = new Date(booking.returnAt);

  return (
    <ScrollView
      className="flex-1 bg-surface"
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}>
      <CustomHeader title="Booking details" subtitle={booking.reference} showBack onBack={onBack} />

      <BikeMiniCard bike={bike} />
      <View className="mt-3 flex-row items-center justify-between">
        <StatusBadge status={badge.status} label={badge.label} />
        <Button variant="ghost" size="sm" label="View bike" onPress={onViewBike} />
      </View>

      {booking.sample ? (
        <AppText variant="caption" tone="muted" className="mt-1">
          Sample booking, shown so every booking state can be previewed.
        </AppText>
      ) : null}

      {status === 'cancelled' && booking.cancelledAt ? (
        <View className="mt-4 flex-row items-start rounded-lg border border-line bg-surface-card p-3">
          <CalendarX size={18} color={colors.content.secondary} />
          <View className="ml-3 flex-1">
            <AppText variant="bodySm" weight="bold">
              Cancelled on {formatDateTime(new Date(booking.cancelledAt))}
            </AppText>
            <AppText variant="caption" className="mt-0.5">
              {refundText(booking)}
            </AppText>
          </View>
        </View>
      ) : null}

      <View className="mt-5 rounded-lg border border-line bg-surface-card px-4">
        <SummaryRow icon={Hash} label="Booking reference" value={booking.reference} />
        <Divider />
        <SummaryRow
          icon={Clock}
          label="Duration"
          value={`${PERIOD_LABEL[booking.period]} · ${formatDuration(booking.period, booking.quote.units)}`}
        />
        <Divider />
        <SummaryRow icon={CalendarCheck} label="Pickup" value={formatDateTime(pickupAt)} />
        <Divider />
        <SummaryRow icon={CalendarCheck} label="Return" value={formatDateTime(returnAt)} />
        <Divider />
        <SummaryRow
          icon={booking.delivery ? Truck : MapPin}
          label="Handover"
          value={
            booking.delivery
              ? `Doorstep delivery by BairHo staff to ${booking.deliveryAddress}`
              : `Pick up in ${bike.area.name}, ${bike.area.city}`
          }
        />
        <Divider />
        <SummaryRow icon={HardHat} label="Helmets (rider + passenger)" value={helmetDescription} />
        <Divider />
        <SummaryRow
          icon={ShieldCheck}
          label="Safety agreement accepted"
          value={formatDateTime(new Date(booking.agreementAcceptedAt))}
        />
      </View>

      <View className="mt-5">
        <PriceSummary
          quote={booking.quote}
          bike={bike}
          period={booking.period}
          settings={settings}
          helmetDescription={helmetDescription}
        />
      </View>

      <Accordion title="Rental terms" subtitle="Conditions and safety rules for this booking" className="mt-5">
        <Terms items={RENTAL_CONDITIONS} />
        <Divider />
        <Terms items={SAFETY_REQUIREMENTS} />
      </Accordion>

      {review ? (
        <View className="mt-5 rounded-lg border border-line bg-surface-card p-4">
          <AppText variant="cardTitle">Your review</AppText>
          <Rating value={review.rating} variant="stars" className="mt-2" />
          <AppText variant="bodySm" tone="secondary" className="mt-2">
            {review.text}
          </AppText>
        </View>
      ) : null}

      {onWriteReview ? (
        <SecondaryButton label="Write a review" leftIcon={MessageSquareText} onPress={onWriteReview} className="mt-6" />
      ) : null}
      {onCancel ? (
        <Button variant="destructive" label="Cancel booking" leftIcon={CalendarX} onPress={onCancel} className="mt-6" />
      ) : null}
    </ScrollView>
  );
}
