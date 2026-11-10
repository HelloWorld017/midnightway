import { repo } from '@/bridge/repository';
import { Dialog } from '@/components/common/Dialog';
import { useInvokeRepo } from '@/hooks/useRepo';
import { defineI18n } from '@simplei18n/core';
import { useI18n } from '@simplei18n/core/react';
import { useState } from 'react';
import * as styles from './NetworkPopup.css';

defineI18n(
  yaml => yaml`
  # scope: networkPopup
  connectTo: 'Connect to {ssid}'
  password: 'Password'
  cancel: 'Cancel'
`,
);

export const WifiPasswordDialog = ({
  point,
  onClose,
}: {
  point: { path: string; ssid: string };
  onClose: () => void;
}) => {
  const { t } = useI18n();
  const invoke = useInvokeRepo();
  const [password, setPassword] = useState('');

  return (
    <Dialog title={t(t.networkPopup.connectTo, { ssid: point.ssid })} onClose={onClose}>
      <form
        onSubmit={event => {
          event.preventDefault();
          void invoke(repo.network.$invokeMethod('connectWifi', point.path, password));
          onClose();
        }}
      >
        <label css={styles.captionStyle} htmlFor="wifi-password">
          {t(t.networkPopup.password)}
        </label>
        <input
          css={styles.inputStyle}
          id="wifi-password"
          type="password"
          value={password}
          onChange={event => setPassword(event.target.value)}
          required
        />
        <div css={styles.actionsStyle}>
          <button css={styles.buttonStyle} type="button" onClick={onClose}>
            {t(t.networkPopup.cancel)}
          </button>
          <button css={styles.buttonStyle} type="submit">
            {t(t.networkPopup.connect)}
          </button>
        </div>
      </form>
    </Dialog>
  );
};
