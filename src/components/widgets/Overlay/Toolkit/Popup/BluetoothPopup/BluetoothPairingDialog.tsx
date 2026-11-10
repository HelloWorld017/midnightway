import { repo } from '@/bridge/repository';
import { Dialog } from '@/components/common/Dialog';
import { useInvokeRepo } from '@/hooks/useRepo';
import { defineI18n } from '@simplei18n/core';
import { useI18n } from '@simplei18n/core/react';
import { useState } from 'react';
import * as styles from './BluetoothPopup.css';
import type { BluetoothPrompt } from '@/repository/bluetooth';

defineI18n(
  yaml => yaml`
  # scope: bluetoothPopup
  pairing: 'Bluetooth pairing'
  enterCode: 'Enter this code on the device: {code}'
  confirmCode: 'Confirm code {code}'
  allowPairing: 'Allow pairing?'
  pin: 'PIN code'
  passkey: 'Passkey'
  close: 'Close'
  cancel: 'Cancel'
  confirm: 'Confirm'
`,
);

export const BluetoothPairingDialog = ({ prompt }: { prompt: BluetoothPrompt }) => {
  const { t } = useI18n();
  const invoke = useInvokeRepo();
  const [answer, setAnswer] = useState('');
  const respond = (value: string | null) => {
    void invoke(repo.bluetooth.$invokeMethod('respond', value));
    setAnswer('');
  };

  return (
    <Dialog title={t(t.bluetoothPopup.pairing)} onClose={() => respond(null)}>
      <form
        onSubmit={event => {
          event.preventDefault();
          respond(answer);
        }}
      >
        <p css={styles.captionStyle}>{prompt.device}</p>
        {prompt.kind === 'display' ? (
          <p css={styles.captionStyle}>
            {t(t.bluetoothPopup.enterCode, { code: prompt.code ?? '' })}
          </p>
        ) : prompt.kind === 'confirm' ? (
          <p css={styles.captionStyle}>
            {prompt.code !== undefined
              ? t(t.bluetoothPopup.confirmCode, { code: prompt.code })
              : t(t.bluetoothPopup.allowPairing)}
          </p>
        ) : (
          <label css={styles.captionStyle}>
            {prompt.kind === 'pin' ? t(t.bluetoothPopup.pin) : t(t.bluetoothPopup.passkey)}
            <input
              css={styles.inputStyle}
              type="text"
              inputMode={prompt.kind === 'passkey' ? 'numeric' : 'text'}
              pattern={prompt.kind === 'passkey' ? '[0-9]{1,6}' : undefined}
              maxLength={prompt.kind === 'passkey' ? 6 : 16}
              value={answer}
              onChange={event => setAnswer(event.target.value)}
              required
            />
          </label>
        )}
        <div css={styles.actionsStyle}>
          <button css={styles.buttonStyle} type="button" onClick={() => respond(null)}>
            {prompt.kind === 'display' ? t(t.bluetoothPopup.close) : t(t.bluetoothPopup.cancel)}
          </button>
          {prompt.kind !== 'display' && (
            <button css={styles.buttonStyle} type="submit">
              {t(t.bluetoothPopup.confirm)}
            </button>
          )}
        </div>
      </form>
    </Dialog>
  );
};
