import { IconBluetooth, IconChevronDown, IconChevronUp } from '@/assets/icons';
import { repo } from '@/bridge/repository';
import { Collapsible } from '@/components/common/Collapsible';
import { useInvokeRepo } from '@/hooks/useRepo';
import { defineI18n } from '@simplei18n/core';
import { useI18n } from '@simplei18n/core/react';
import { useState } from 'react';
import * as styles from './BluetoothPopup.css';
import type { BluetoothDevice } from '@/repository/bluetooth';

defineI18n(
  yaml => yaml`
  # scope: bluetoothPopup
  connected: 'Connected'
  connecting: 'Connecting'
  paired: 'Paired'
  notPaired: 'Not paired'
  connect: 'Connect'
  disconnect: 'Disconnect'
  remove: 'Remove'
`,
);

export const BluetoothItem = ({ device }: { device: BluetoothDevice }) => {
  const { t } = useI18n();
  const invoke = useInvokeRepo();
  const [expanded, setExpanded] = useState(false);
  const status = device.connected
    ? t(t.bluetoothPopup.connected)
    : device.connecting
      ? t(t.bluetoothPopup.connecting)
      : device.paired
        ? t(t.bluetoothPopup.paired)
        : t(t.bluetoothPopup.notPaired);

  return (
    <li css={styles.itemStyle}>
      <button
        css={styles.itemButtonStyle}
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <span css={styles.itemIconStyle}>
          <IconBluetooth />
        </span>
        <span css={styles.itemTextStyle}>
          <span css={styles.itemNameStyle}>{device.name}</span>
          <span css={styles.captionStyle}>
            {status} · {device.address}
            {device.battery >= 0 ? ` · ${Math.round(device.battery * 100)}%` : ''}
          </span>
        </span>
        {expanded ? <IconChevronUp /> : <IconChevronDown />}
      </button>
      <Collapsible orientation="vertical" isVisible={expanded}>
        <div css={styles.actionsStyle} inert={!expanded}>
          {device.connected ? (
            <button
              css={styles.buttonStyle}
              type="button"
              onClick={() =>
                void invoke(repo.bluetooth.$invokeMethod('disconnectDevice', device.address))
              }
            >
              {t(t.bluetoothPopup.disconnect)}
            </button>
          ) : (
            <button
              css={styles.buttonStyle}
              type="button"
              disabled={device.connecting}
              onClick={() =>
                void invoke(repo.bluetooth.$invokeMethod('connectDevice', device.address))
              }
            >
              {t(t.bluetoothPopup.connect)}
            </button>
          )}
          {device.paired && (
            <button
              css={styles.buttonStyle}
              type="button"
              onClick={() =>
                void invoke(repo.bluetooth.$invokeMethod('removeDevice', device.address))
              }
            >
              {t(t.bluetoothPopup.remove)}
            </button>
          )}
        </div>
      </Collapsible>
    </li>
  );
};
