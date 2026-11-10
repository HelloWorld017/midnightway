import { IconRefreshCw, IconWifi } from '@/assets/icons';
import { repo } from '@/bridge/repository';
import { Dialog } from '@/components/common/Dialog';
import { useNetworkState } from '@/components/widgets/StatusBar/hooks/useNetworkState';
import { useInvokeRepo, useRepo } from '@/hooks/useRepo';
import { formatNumberByUnit } from '@/utils/format';
import { useState } from 'react';
import * as popupStyles from '../index.css';
import { ConnectionItem } from './ConnectionItem';
import * as styles from './Connections.css';

export const NetworkPopup = ({ width }: { width: string }) => {
  const points = useRepo(repo.network.accessPoints) ?? [];
  const wifi = useRepo(repo.network.wifiEnabled);
  const usage = useRepo(repo.network.usage);
  const error = useRepo(repo.network.wifiError);
  const network = useNetworkState();
  const invoke = useInvokeRepo();
  const [passwordPoint, setPasswordPoint] = useState<{ path: string; ssid: string } | null>(null);
  const [password, setPassword] = useState('');

  const showPassword = (point: { path: string; ssid: string }) => {
    setPassword('');
    setPasswordPoint(point);
  };

  return (
    <div css={popupStyles.popupStyle(width)}>
      <header css={styles.headerStyle}>
        <h1 css={styles.titleStyle}>Internet</h1>
        <div css={styles.controlsStyle}>
          <button
            css={styles.buttonStyle}
            type="button"
            onClick={() => void invoke(repo.network.$invokeMethod('setWifiEnabled', !wifi))}
          >
            Wi-Fi {wifi ? 'On' : 'Off'}
          </button>
          <button
            css={styles.iconButtonStyle}
            type="button"
            aria-label="Refresh networks"
            disabled={!wifi}
            onClick={() => void invoke(repo.network.$invokeMethod('scanWifi'))}
          >
            <IconRefreshCw />
          </button>
        </div>
      </header>

      <div css={styles.cardsStyle}>
        <div css={styles.cardStyle}>
          <span css={styles.captionStyle}>Connection</span>
          <span css={styles.valueStyle}>{network.text}</span>
        </div>
        <div css={styles.cardStyle}>
          <span css={styles.captionStyle}>Download</span>
          <span css={styles.valueStyle}>
            {usage && usage.initialRx !== null
              ? `${formatNumberByUnit(usage.totalRx - usage.initialRx)}B`
              : '—'}
          </span>
        </div>
        <div css={styles.cardStyle}>
          <span css={styles.captionStyle}>Upload</span>
          <span css={styles.valueStyle}>
            {usage && usage.initialTx !== null
              ? `${formatNumberByUnit(usage.totalTx - usage.initialTx)}B`
              : '—'}
          </span>
        </div>
      </div>

      {error && (
        <p css={styles.errorStyle} role="alert">
          {error}
        </p>
      )}
      {!wifi ? (
        <p css={popupStyles.emptyStyle}>Wi-Fi is off</p>
      ) : points.length === 0 ? (
        <p css={popupStyles.emptyStyle}>No networks found</p>
      ) : (
        <ul css={styles.listStyle}>
          {points.map(point => (
            <ConnectionItem
              key={point.path}
              icon={<IconWifi />}
              name={point.ssid}
              description={`${point.connected ? 'Connected · ' : ''}${point.secured ? 'Secured' : 'Open'} · ${point.strength}%`}
            >
              {point.connected ? (
                <button
                  css={styles.buttonStyle}
                  type="button"
                  onClick={() => void invoke(repo.network.$invokeMethod('disconnectWifi'))}
                >
                  Disconnect
                </button>
              ) : (
                <>
                  <button
                    css={styles.buttonStyle}
                    type="button"
                    onClick={() =>
                      point.secured && !point.saved
                        ? showPassword(point)
                        : void invoke(repo.network.$invokeMethod('connectWifi', point.path, null))
                    }
                  >
                    Connect
                  </button>
                  {point.secured && point.saved && (
                    <button
                      css={styles.buttonStyle}
                      type="button"
                      onClick={() => showPassword(point)}
                    >
                      Enter password
                    </button>
                  )}
                </>
              )}
            </ConnectionItem>
          ))}
        </ul>
      )}

      {passwordPoint && (
        <Dialog title={`Connect to ${passwordPoint.ssid}`} onClose={() => setPasswordPoint(null)}>
          <form
            onSubmit={event => {
              event.preventDefault();
              void invoke(repo.network.$invokeMethod('connectWifi', passwordPoint.path, password));
              setPasswordPoint(null);
              setPassword('');
            }}
          >
            <label css={styles.captionStyle} htmlFor="wifi-password">
              Password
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
              <button css={styles.buttonStyle} type="button" onClick={() => setPasswordPoint(null)}>
                Cancel
              </button>
              <button css={styles.buttonStyle} type="submit">
                Connect
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
};
