/**
 * @file Shared copy button: runs a copy function and shows "copied"/"failed" feedback.
 */

import { COPY_STATUS_STYLES } from '../../data/styles';
import { UI_TEXT } from '../../data/ui-text';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { Button } from './Button';

type CopyButtonProps = {
  label: string;
  copiedLabel: string;
  onCopy: () => Promise<void>;
};

/** Small secondary button with live (screen-reader announced) copy status. */
export const CopyButton = ({ label, copiedLabel, onCopy }: CopyButtonProps) => {
  const { status, handleCopy } = useCopyToClipboard(onCopy);
  const text = { idle: label, copied: copiedLabel, error: UI_TEXT.errors.copyFailed }[status];

  return (
    <Button variant="secondary" size="sm" onClick={handleCopy} className={COPY_STATUS_STYLES[status]}>
      <span aria-live="polite">{text}</span>
    </Button>
  );
};
