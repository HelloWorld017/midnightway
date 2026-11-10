import { IconBluetooth } from '@/assets/icons';
import { repo } from '@/bridge/repository';
import { Dialog } from '@/components/common/Dialog';
import { useInvokeRepo, useRepo } from '@/hooks/useRepo';
import { useEffect, useState } from 'react';
import * as popupStyles from '../index.css';
import { ConnectionItem } from './ConnectionItem';
import * as styles from './Connections.css';

export const BluetoothPopup = ({ width }: { width: string }) => {
  const state = useRepo(repo.bluetooth.state);
  const error = useRepo(repo.bluetooth.error);
  const prompt = useRepo(repo.bluetooth.prompt);
  const invoke = useInvokeRepo();
  const [answer, setAnswer] = useState('');

  useEffect(
    () => () => {
      void invoke(repo.bluetooth.$invokeMethod('respond', null));
    },
    [invoke],
  );

  const respond = (value: string | null) => {
    void invoke(repo.bluetooth.$invokeMethod('respond', value));
    setAnswer('');
  };

  return (
    <div css={popupStyles.popupStyle(width)}>
      <header css={styles.headerStyle}>
        <h1 css={styles.titleStyle}>Bluetooth</h1>
        <div css={styles.controlsStyle}>
          <button
            css={styles.buttonStyle}
            type="button"
            disabled={!state?.available}
            onClick={() => void invoke(repo.bluetooth.$invokeMethod('setPowered', !state?.powered))}
          >
            {state?.powered ? 'On' : 'Off'}
          </button>
          <button
            css={styles.buttonStyle}
            type="button"
            disabled={!state?.powered}
            onClick={() => void invoke(repo.bluetooth.$invokeMethod('scan'))}
          >
            {state?.discovering ? 'Stop scan' : 'Scan'}
          </button>
        </div>
      </header>

      {error && (
        <p css={styles.errorStyle} role="alert">
          {error}
        </p>
      )}
      {!state?.available ? (
        <p css={popupStyles.emptyStyle}>No Bluetooth adapter</p>
      ) : !state.powered ? (
        <p css={popupStyles.emptyStyle}>Bluetooth is off</p>
      ) : !state.devices.length ? (
        <p css={popupStyles.emptyStyle}>No devices found</p>
      ) : (
        <ul css={styles.listStyle}>
          {state.devices.map(device => (
            <ConnectionItem
              key={device.address}
              icon={<IconBluetooth />}
              name={device.name}
              description={`${device.connected ? 'Connected' : device.connecting ? 'Connecting' : device.paired ? 'Paired' : 'Not paired'} · ${device.address}${device.battery >= 0 ? ` · ${Math.round(device.battery * 100)}%` : ''}`}
            >
              {device.connected ? (
                <button
                  css={styles.buttonStyle}
                  type="button"
                  onClick={() =>
                    void invoke(repo.bluetooth.$invokeMethod('disconnectDevice', device.address))
                  }
                >
                  Disconnect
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
                  Connect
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
                  Remove
                </button>
              )}
            </ConnectionItem>
          ))}
        </ul>
      )}

      {prompt && (
        <Dialog title="Bluetooth pairing" onClose={() => respond(null)}>
          <form
            onSubmit={event => {
              event.preventDefault();
              respond(answer);
            }}
          >
            <p css={styles.captionStyle}>{prompt.device}</p>
            {prompt.kind === 'display' ? (
              <p css={styles.captionStyle}>Enter this code on the device: {prompt.code}</p>
            ) : prompt.kind === 'confirm' ? (
              <p css={styles.captionStyle}>
                {prompt.code !== undefined ? `Confirm code ${prompt.code}` : 'Allow pairing?'}
              </p>
            ) : (
              <label css={styles.captionStyle}>
                {prompt.kind === 'pin' ? 'PIN code' : 'Passkey'}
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
                {prompt.kind === 'display' ? 'Close' : 'Cancel'}
              </button>
              {prompt.kind !== 'display' && (
                <button css={styles.buttonStyle} type="submit">
                  Confirm
                </button>
              )}
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
};
