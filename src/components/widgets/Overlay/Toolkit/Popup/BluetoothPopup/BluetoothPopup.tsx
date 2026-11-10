import { repo } from '@/bridge/repository';
import { useInvokeRepo, useRepo } from '@/hooks/useRepo';
import { defineI18n } from '@simplei18n/core';
import { useI18n } from '@simplei18n/core/react';
import { useEffect } from 'react';
import * as popupStyles from '../index.css';
import { BluetoothItem } from './BluetoothItem';
import { BluetoothPairingDialog } from './BluetoothPairingDialog';
import * as styles from './BluetoothPopup.css';

defineI18n(
  yaml => yaml`
  # scope: bluetoothPopup
  title: 'Bluetooth'
  on: 'On'
  off: 'Off'
  scan: 'Scan'
  stopScan: 'Stop scan'
  noAdapter: 'No Bluetooth adapter'
  poweredOff: 'Bluetooth is off'
  noDevices: 'No devices found'
`,
);

export const BluetoothPopup = ({ width }: { width: string }) => {
  const { t } = useI18n();
  const state = useRepo(repo.bluetooth.state);
  const error = useRepo(repo.bluetooth.error);
  const prompt = useRepo(repo.bluetooth.prompt);
  const invoke = useInvokeRepo();

  useEffect(
    () => () => {
      void invoke(repo.bluetooth.$invokeMethod('respond', null));
    },
    [invoke],
  );

  return (
    <div css={popupStyles.popupStyle(width)}>
      <header css={styles.headerStyle}>
        <h1 css={styles.titleStyle}>{t(t.bluetoothPopup.title)}</h1>
        <div css={styles.controlsStyle}>
          <button
            css={styles.buttonStyle}
            type="button"
            disabled={!state?.available}
            onClick={() => void invoke(repo.bluetooth.$invokeMethod('setPowered', !state?.powered))}
          >
            {state?.powered ? t(t.bluetoothPopup.on) : t(t.bluetoothPopup.off)}
          </button>
          <button
            css={styles.buttonStyle}
            type="button"
            disabled={!state?.powered}
            onClick={() => void invoke(repo.bluetooth.$invokeMethod('scan'))}
          >
            {state?.discovering ? t(t.bluetoothPopup.stopScan) : t(t.bluetoothPopup.scan)}
          </button>
        </div>
      </header>
      {error && (
        <p css={styles.errorStyle} role="alert">
          {error}
        </p>
      )}
      {!state?.available ? (
        <p css={popupStyles.emptyStyle}>{t(t.bluetoothPopup.noAdapter)}</p>
      ) : !state.powered ? (
        <p css={popupStyles.emptyStyle}>{t(t.bluetoothPopup.poweredOff)}</p>
      ) : !state.devices.length ? (
        <p css={popupStyles.emptyStyle}>{t(t.bluetoothPopup.noDevices)}</p>
      ) : (
        <ul css={styles.listStyle}>
          {state.devices.map(device => (
            <BluetoothItem key={device.address} device={device} />
          ))}
        </ul>
      )}
      {prompt && <BluetoothPairingDialog prompt={prompt} />}
    </div>
  );
};
