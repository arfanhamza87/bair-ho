import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import {
  DocumentPreviewView,
  DocumentUploadView,
  VerificationOverviewView,
} from '@/features/verification/components/VerificationViews';
import {
  displayStatus,
  INITIAL_VERIFICATION,
  verificationReducer,
  type VerificationAction,
  type VerificationState,
} from '@/features/verification/model';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const AT = '2026-12-01T09:00:00.000Z';
const run = (actions: VerificationAction[], from: VerificationState = INITIAL_VERIFICATION) =>
  actions.reduce(verificationReducer, from);
const ALL_DOCS: VerificationAction[] = (['nidFront', 'nidBack', 'licenceFront', 'licenceBack', 'selfie'] as const).map(
  (key) => ({ type: 'setDocument', key, uri: `file:///${key}.jpg` }),
);

describe('verification state machine', () => {
  it('starts not started, then in progress', () => {
    expect(displayStatus(INITIAL_VERIFICATION)).toBe('not_started');
    expect(displayStatus(run(ALL_DOCS.slice(0, 1)))).toBe('in_progress');
  });

  it('cannot submit until every document is added', () => {
    expect(run([...ALL_DOCS.slice(0, 4), { type: 'submit', at: AT }]).status).toBe('draft');
    expect(run([...ALL_DOCS, { type: 'submit', at: AT }]).status).toBe('pending');
  });

  it('pending → verified, and documents are locked', () => {
    const verified = run([...ALL_DOCS, { type: 'submit', at: AT }, { type: 'approve', at: AT }]);
    expect(displayStatus(verified)).toBe('verified');
    expect(run([{ type: 'setDocument', key: 'selfie', uri: null }], verified)).toBe(verified);
  });

  it('pending → rejected with a reason, then can be fixed and resubmitted', () => {
    const rejected = run([...ALL_DOCS, { type: 'submit', at: AT }, { type: 'reject', at: AT, reason: 'Blurry licence' }]);
    expect(displayStatus(rejected)).toBe('rejected');
    expect(rejected.rejectionReason).toBe('Blurry licence');

    const fixed = run([{ type: 'setDocument', key: 'licenceFront', uri: 'file:///new.jpg' }], rejected);
    expect(fixed.status).toBe('draft');
    const resubmitted = run([{ type: 'submit', at: AT }], fixed);
    expect(resubmitted.status).toBe('pending');
    expect(resubmitted.rejectionReason).toBeNull();
  });

  it('cannot approve or reject unless pending', () => {
    expect(run([{ type: 'approve', at: AT }]).status).toBe('draft');
    expect(run([{ type: 'reject', at: AT, reason: 'x' }]).status).toBe('draft');
  });
});

const wrap = (node: React.ReactElement) => render(<SafeAreaProvider initialMetrics={metrics}>{node}</SafeAreaProvider>);

describe('verification screens', () => {
  it('overview shows the steps, enables submit only when complete, and offers dev review', async () => {
    const onSubmit = jest.fn();
    const onApprove = jest.fn();
    const complete = run(ALL_DOCS);
    await wrap(
      <VerificationOverviewView
        state={complete}
        onOpenStep={() => undefined}
        onSubmit={onSubmit}
        onBack={() => undefined}
        devTools={{ onApprove, onReject: jest.fn(), onReset: jest.fn() }}
      />,
    );
    expect(screen.getByRole('button', { name: 'National ID (NID): added' })).toBeTruthy();
    expect(screen.getByText(/photos stay on this phone and are not uploaded/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Submit for verification' }));
    expect(onSubmit).toHaveBeenCalled();
    // Dev review only works while pending.
    expect(screen.getByRole('button', { name: 'Approve' }).props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true }),
    );
  });

  it.each([
    ['pending', 'Verification pending'],
    ['verified', 'You are verified'],
  ] as const)('shows the %s state', async (status, title) => {
    const state = run([...ALL_DOCS, { type: 'submit', at: AT }, ...(status === 'verified' ? [{ type: 'approve', at: AT } as const] : [])]);
    await wrap(<VerificationOverviewView state={state} onOpenStep={() => undefined} onSubmit={() => undefined} onBack={() => undefined} />);
    expect(screen.getByText(title)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Submit for verification' })).toBeNull();
  });

  it('shows the rejected state with the reason and a resubmit button', async () => {
    const state = run([...ALL_DOCS, { type: 'submit', at: AT }, { type: 'reject', at: AT, reason: 'Blurry licence' }]);
    await wrap(<VerificationOverviewView state={state} onOpenStep={() => undefined} onSubmit={() => undefined} onBack={() => undefined} />);
    expect(screen.getByText('Verification rejected')).toBeTruthy();
    expect(screen.getByText('Reason: Blurry licence')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Submit again' })).toBeTruthy();
  });

  it('upload screen offers camera and gallery for each side, and preview once added', async () => {
    const onTakePhoto = jest.fn();
    const onChooseFromGallery = jest.fn();
    const onPreview = jest.fn();
    const state = run([{ type: 'setDocument', key: 'nidFront', uri: 'file:///front.jpg' }]);
    await wrap(
      <DocumentUploadView
        step="nid"
        state={state}
        onTakePhoto={onTakePhoto}
        onChooseFromGallery={onChooseFromGallery}
        onPreview={onPreview}
        onDone={() => undefined}
        onBack={() => undefined}
      />,
    );
    await fireEvent.press(screen.getByRole('imagebutton', { name: 'NID front photo added. Open preview' }));
    expect(onPreview).toHaveBeenCalledWith('nidFront');
    await fireEvent.press(screen.getByRole('button', { name: 'Take photo' }));
    expect(onTakePhoto).toHaveBeenCalledWith('nidBack');
    await fireEvent.press(screen.getByRole('button', { name: 'Gallery' }));
    expect(onChooseFromGallery).toHaveBeenCalledWith('nidBack');
    expect(screen.getByRole('button', { name: 'Add the photos above' }).props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true }),
    );
  });

  it('preview supports retake, replace and remove, and locks after submitting', async () => {
    const onRemove = jest.fn();
    const onRetake = jest.fn();
    const { rerender } = await wrap(
      <DocumentPreviewView label="NID front" uri="file:///front.jpg" editable onRetake={onRetake} onReplaceFromGallery={jest.fn()} onRemove={onRemove} onClose={jest.fn()} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Retake' }));
    expect(onRetake).toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Remove photo' }));
    expect(onRemove).toHaveBeenCalled();

    await rerender(
      <SafeAreaProvider initialMetrics={metrics}>
        <DocumentPreviewView label="NID front" uri="file:///front.jpg" editable={false} onRetake={onRetake} onReplaceFromGallery={jest.fn()} onRemove={onRemove} onClose={jest.fn()} />
      </SafeAreaProvider>,
    );
    expect(screen.queryByRole('button', { name: 'Remove photo' })).toBeNull();
    expect(screen.getByText('Locked while under review or verified.')).toBeTruthy();
  });
});
