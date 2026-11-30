import { router, useLocalSearchParams } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';

import { EmptyState, Screen } from '@/components/ui';
import { DocumentPreviewView } from '@/features/verification/components/VerificationViews';
import { canEdit, DOCUMENT_LABEL, type DocumentKey } from '@/features/verification/model';
import { usePickDocument } from '@/features/verification/usePickDocument';
import { useVerification } from '@/features/verification/VerificationProvider';

export default function DocumentPreviewScreen() {
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const { state, setDocument } = useVerification();
  const { pick } = usePickDocument();

  const key = doc && doc in DOCUMENT_LABEL ? (doc as DocumentKey) : null;
  const uri = key ? state.documents[key] : null;

  if (!key || !uri) {
    return (
      <Screen>
        <EmptyState icon={CircleAlert} title="No photo to preview" message="This document has not been added yet." actionLabel="Go back" onAction={() => router.back()} />
      </Screen>
    );
  }

  return (
    <DocumentPreviewView
      label={DOCUMENT_LABEL[key]}
      uri={uri}
      editable={canEdit(state)}
      onRetake={() => void pick(key, 'camera')}
      onReplaceFromGallery={() => void pick(key, 'library')}
      onRemove={() => {
        setDocument(key, null);
        router.back();
      }}
      onClose={() => router.back()}
    />
  );
}
