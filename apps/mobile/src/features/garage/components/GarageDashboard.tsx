import { earningsSummary, formatBDT, OWNER_RULES, type Payout } from '@bairho/shared';
import {
  CalendarCheck,
  CircleCheck,
  CirclePlus,
  Clock,
  Inbox,
  Motorbike,
  PencilLine,
  TrendingUp,
  Wallet,
} from 'lucide-react-native';
import { ScrollView, View } from 'react-native';

import { AppText, Button, EmptyState, FilterChip, PrimaryButton, SectionHeader, SegmentedControl, StatusBadge } from '@/components/ui';
import { colors } from '@/theme';
import { formatShortDate } from '@/utils/dates';

import {
  earningEntries,
  overview,
  REQUEST_TABS,
  requestsForTab,
  statusOf,
  type GarageBike,
  type OwnerRequest,
  type RequestTab,
} from '../model';
import { GarageBikeCard, RequestCard, StatTile } from './GarageParts';

export type GarageSection = 'overview' | 'bikes' | 'requests' | 'earnings';

const SECTIONS: { id: GarageSection; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'bikes', label: 'Bikes' },
  { id: 'requests', label: 'Requests' },
  { id: 'earnings', label: 'Earnings' },
];

export interface GarageDashboardProps {
  bikes: readonly GarageBike[];
  requests: readonly OwnerRequest[];
  payouts: readonly Payout[];
  now: Date;
  commissionRate: number;
  section: GarageSection;
  onChangeSection: (section: GarageSection) => void;
  requestTab: RequestTab;
  onChangeRequestTab: (tab: RequestTab) => void;
  onOpenBike: (bike: GarageBike) => void;
  onOpenRequest: (id: string) => void;
  onAddBike: () => void;
  /** Present when a listing draft is in progress. */
  onContinueDraft?: () => void;
  draftTitle?: string;
  /** Masked bKash number for payouts. */
  payoutAccount: string;
}

export function GarageDashboard(props: GarageDashboardProps) {
  const { section, onChangeSection } = props;
  return (
    <View>
      <SegmentedControl className="mt-5" options={SECTIONS} value={section} onChange={onChangeSection} />
      <View className="mt-5">
        {section === 'overview' ? <OverviewSection {...props} /> : null}
        {section === 'bikes' ? <BikesSection {...props} /> : null}
        {section === 'requests' ? <RequestsSection {...props} /> : null}
        {section === 'earnings' ? <EarningsSection {...props} /> : null}
      </View>
      <AppText variant="caption" tone="muted" className="mt-6">
        Preview: bikes marked Sample, their requests and earnings are sample data. Your actions are saved on this phone only.
      </AppText>
    </View>
  );
}

function Grid({ children }: { children: React.ReactNode[] }) {
  return (
    <View className="flex-row flex-wrap justify-between" style={{ rowGap: 10 }}>
      {children.map((child, index) => (
        <View key={index} style={{ width: '48.5%' }}>
          {child}
        </View>
      ))}
    </View>
  );
}

function OverviewSection({ bikes, requests, now, commissionRate, onOpenRequest, onChangeSection, onChangeRequestTab }: GarageDashboardProps) {
  const stats = overview(bikes, requests, now, commissionRate);
  const pending = requestsForTab(requests, 'pending', now);
  return (
    <View>
      <Grid>
        {[
          <StatTile key="bikes" icon={Motorbike} label="Bikes listed" value={String(stats.bikes)} />,
          <StatTile key="active" icon={CalendarCheck} label="Active rentals" value={String(stats.activeRentals)} />,
          <StatTile key="pending" icon={Inbox} label="Pending requests" value={String(stats.pendingRequests)} tone="warning" />,
          <StatTile key="completed" icon={CircleCheck} label="Completed rentals" value={String(stats.completedRentals)} tone="success" />,
          <StatTile key="gross" icon={TrendingUp} label="Gross rental value" value={formatBDT(stats.gross)} />,
          <StatTile key="net" icon={Wallet} label="Estimated earnings" value={formatBDT(stats.net)} tone="success" />,
        ]}
      </Grid>

      <SectionHeader
        title="Needs your answer"
        className="mt-7"
        actionLabel={pending.length ? 'All requests' : undefined}
        onAction={() => {
          onChangeRequestTab('pending');
          onChangeSection('requests');
        }}
      />
      {pending.length === 0 ? (
        <AppText variant="bodySm" tone="secondary" className="mt-2">
          No requests waiting. New requests appear here.
        </AppText>
      ) : (
        <View className="mt-3" style={{ gap: 10 }}>
          {pending.slice(0, 2).map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              bike={bikes.find((bike) => bike.id === request.bikeId)}
              status="pending"
              now={now}
              commissionRate={commissionRate}
              onPress={() => onOpenRequest(request.id)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function BikesSection({ bikes, onOpenBike, onAddBike, onContinueDraft, draftTitle }: GarageDashboardProps) {
  // Adding a bike comes first so owners never have to scroll past their list to find it.
  // Only one new listing at a time: an unfinished draft replaces the add button.
  return (
    <View>
      {onContinueDraft ? (
        <View className="mb-5 rounded-lg border border-dashed border-line-strong p-4">
          <View className="flex-row items-center">
            <PencilLine size={18} color={colors.accent.DEFAULT} />
            <View className="ml-3 flex-1">
              <AppText variant="bodySm" weight="bold">
                Draft listing
              </AppText>
              <AppText variant="caption" numberOfLines={1}>
                {draftTitle}
              </AppText>
            </View>
            <Button size="sm" label="Continue" onPress={onContinueDraft} />
          </View>
          <AppText variant="caption" tone="muted" className="mt-2">
            Finish this draft to add another bike.
          </AppText>
        </View>
      ) : (
        <PrimaryButton
          label={bikes.length === 0 ? 'List your first bike' : 'Add bike'}
          leftIcon={CirclePlus}
          onPress={onAddBike}
          className="mb-5"
        />
      )}
      {bikes.length === 0 ? (
        <EmptyState icon={Motorbike} title="No bikes yet" message="List your first motorcycle to start earning." />
      ) : (
        <View style={{ gap: 10 }}>
          {bikes.map((bike) => (
            <GarageBikeCard key={bike.id} bike={bike} onPress={() => onOpenBike(bike)} />
          ))}
        </View>
      )}
    </View>
  );
}

function RequestsSection({ bikes, requests, now, commissionRate, requestTab, onChangeRequestTab, onOpenRequest }: GarageDashboardProps) {
  const list = requestsForTab(requests, requestTab, now);
  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {REQUEST_TABS.map((tab) => {
          const count = requestsForTab(requests, tab.id, now).length;
          return (
            <FilterChip
              key={tab.id}
              label={`${tab.label} (${count})`}
              selected={requestTab === tab.id}
              onPress={() => onChangeRequestTab(tab.id)}
            />
          );
        })}
      </ScrollView>
      {requestTab === 'pending' ? (
        <View className="mt-3 flex-row items-center">
          <Clock size={14} color={colors.warning.DEFAULT} />
          <AppText variant="caption" className="ml-2 flex-1">
            Answer within {OWNER_RULES.responseHours} hours, or the request expires and the renter is refunded.
          </AppText>
        </View>
      ) : null}
      {list.length === 0 ? (
        <EmptyState icon={Inbox} title={`No ${requestTab} requests`} message="Booking requests for your bikes show up here." />
      ) : (
        <View className="mt-4" style={{ gap: 10 }}>
          {list.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              bike={bikes.find((bike) => bike.id === request.bikeId)}
              status={statusOf(request, now)}
              now={now}
              commissionRate={commissionRate}
              onPress={() => onOpenRequest(request.id)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function MoneyRow({ label, detail, value, strong, tone }: { label: string; detail?: string; value: number; strong?: boolean; tone?: 'success' }) {
  const amount = value < 0 ? `−${formatBDT(-value)}` : formatBDT(value);
  return (
    <View accessible accessibilityLabel={`${label}: ${amount}`} className="flex-row items-start justify-between py-2">
      <View className="mr-3 flex-1">
        <AppText variant="bodySm" weight={strong ? 'bold' : 'regular'}>
          {label}
        </AppText>
        {detail ? <AppText variant="caption">{detail}</AppText> : null}
      </View>
      <AppText variant={strong ? 'cardTitle' : 'bodySm'} weight={strong ? 'extrabold' : 'semibold'} tone={tone}>
        {amount}
      </AppText>
    </View>
  );
}

function EarningsSection({ requests, payouts, now, commissionRate, payoutAccount }: GarageDashboardProps) {
  const entries = earningEntries(requests, now);
  const summary = earningsSummary(entries, commissionRate);
  const lateCancels = entries.filter((entry) => entry.outcome === 'late_cancel').length;
  return (
    <View>
      <View className="rounded-lg border border-line bg-surface-card px-4 py-2">
        <MoneyRow label="Gross rental value" detail={`${entries.length - lateCancels} completed, ${lateCancels} cancelled late`} value={summary.gross} />
        <MoneyRow label="Refund adjustments" detail="Rental refunded to renters on late cancellations (50%)" value={summary.refundAdjustments} />
        <MoneyRow label={`Platform commission (${Math.round(commissionRate * 100)}%)`} detail="On the rental you keep" value={summary.commission} />
        <View className="border-t border-line" />
        <MoneyRow label="Net estimated earnings" value={summary.net} strong tone="success" />
      </View>

      <SectionHeader title="Payout history" className="mt-7" />
      <AppText variant="caption" className="mt-1">
        Paid every Monday to {OWNER_RULES.payoutMethod} {payoutAccount} for the previous week (Mon–Sun).
      </AppText>
      <View className="mt-3 rounded-lg border border-line bg-surface-card px-4">
        {payouts.length === 0 ? (
          <AppText variant="bodySm" tone="secondary" className="py-4">
            No payouts yet.
          </AppText>
        ) : (
          payouts.map((payout, index) => (
            <View
              key={payout.weekStart.toISOString()}
              accessible
              accessibilityLabel={`${formatShortDate(payout.weekStart)} to ${formatShortDate(payout.weekEnd)}: ${formatBDT(payout.amount)}, ${payout.status === 'paid' ? 'paid' : 'in progress'}`}
              className={index > 0 ? 'border-t border-line py-3' : 'py-3'}>
              <View className="flex-row items-center justify-between">
                <AppText variant="bodySm" weight="semibold">
                  {formatShortDate(payout.weekStart)} – {formatShortDate(payout.weekEnd)}
                </AppText>
                <AppText variant="bodySm" weight="bold">
                  {formatBDT(payout.amount)}
                </AppText>
              </View>
              <View className="mt-1 flex-row items-center justify-between">
                <AppText variant="caption">
                  {payout.rentals} rental{payout.rentals === 1 ? '' : 's'} ·{' '}
                  {payout.status === 'paid' ? `Paid ${formatShortDate(payout.payoutDate)}` : `Pays ${formatShortDate(payout.payoutDate)}`}
                </AppText>
                <StatusBadge status={payout.status === 'paid' ? 'completed' : 'pending'} label={payout.status === 'paid' ? 'Paid' : 'This week'} />
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  );
}
