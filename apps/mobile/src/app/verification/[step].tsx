import { router, useLocalSearchParams } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';

import { EmptyState, Screen } from '@/components/ui';
import { DocumentUploadView } from '@/features/verification/components/VerificationViews';
import { STEP_DOCUMENTS, type VerificationStep } from '@/features/verification/model';
import { usePickDocument } from '@/features/verification/usePickDocument';
import { useVerification } from '@/features/verification/VerificationProvider';

export default function VerificationStepScreen() {
  const { step } = useLocalSearchParams<{ step: string }>();
  const { state } = useVerification();
  const { pick, error } = usePickDocument();

  if (!step || !(step in STEP_DOCUMENTS)) {
    return (
      <Screen>
        <EmptyState icon={CircleAlert} title="Unknown step" message="Go back to identity verification." actionLabel="Go back" onAction={() => router.back()} />
      </Screen>
    );
  }

  return (
    <DocumentUploadView
      step={step as VerificationStep}
      state={state}
      error={error}
      onTakePhoto={(key) => void pick(key, 'camera')}
      onChooseFromGallery={(key) => void pick(key, 'library')}
      onPreview={(key) => router.push({ pathname: '/verification/preview', params: { doc: key } })}
      onDone={() => router.back()}
      onBack={() => router.back()}
    />
  );
}
