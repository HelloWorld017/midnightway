import { useRootProvider } from '@/components/common/RootProvider';
import { useLatestRef } from '@/hooks/useLatestRef';
import { useEffect, useId, useRef } from 'react';
import * as styles from './Dialog.css';
import type { ReactNode } from 'react';

type DialogProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
};

export const Dialog = ({ title, children, onClose }: DialogProps) => {
  const titleId = useId();
  const { document: rootDocument } = useRootProvider();
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useLatestRef(onClose);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeRef.current();
        return;
      }
    };

    rootDocument.addEventListener('keydown', onKeyDown);
    return () => rootDocument.removeEventListener('keydown', onKeyDown);
  }, [rootDocument, closeRef]);

  return (
    <div css={styles.backdropStyle}>
      <dialog open ref={ref} css={styles.dialogStyle} aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId} css={styles.titleStyle}>
          {title}
        </h2>
        {children}
      </dialog>
    </div>
  );
};
