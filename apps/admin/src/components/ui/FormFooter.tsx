import { Button } from './Button';

/** Cancel + Save buttons for form dialogs (Save submits the dialog's form). */
export function FormFooter({ onClose, saveLabel = 'Save' }: { onClose: () => void; saveLabel?: string }) {
  return (
    <>
      <Button variant="secondary" onClick={onClose}>
        Cancel
      </Button>
      <Button type="submit">{saveLabel}</Button>
    </>
  );
}
