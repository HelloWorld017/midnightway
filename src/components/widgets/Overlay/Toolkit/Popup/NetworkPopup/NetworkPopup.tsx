import { IconRefreshCw } from '@/assets/icons';
import { repo } from '@/bridge/repository';
import { useNetworkState } from '@/components/widgets/StatusBar/hooks/useNetworkState';
import { useInvokeRepo, useRepo } from '@/hooks/useRepo';
import { formatNumberByUnit } from '@/utils/format';
import { defineI18n } from '@simplei18n/core';
import { useI18n } from '@simplei18n/core/react';
import { useState } from 'react';
import * as popupStyles from '../index.css';
import { NetworkItem } from './NetworkItem';
import * as styles from './NetworkPopup.css';
import { WifiPasswordDialog } from './WifiPasswordDialog';

defineI18n(
  yaml => yaml`
  # scope: networkPopup
  title: 'Internet'
  wifiOn: 'Wi-Fi On'
  wifiOff: 'Wi-Fi Off'
  connection: 'Connection'
  download: 'Download'
  upload: 'Upload'
  poweredOff: 'Wi-Fi is off'
  noNetworks: 'No networks found'
`,
);

export const NetworkPopup = ({ width }: { width: string }) => {
  const { t } = useI18n();
  const points = useRepo(repo.network.accessPoints) ?? [];
  const wifi = useRepo(repo.network.wifiEnabled);
  const usage = useRepo(repo.network.usage);
  const error = useRepo(repo.network.wifiError);
  const network = useNetworkState();
  const invoke = useInvokeRepo();
  const [passwordPoint, setPasswordPoint] = useState<{ path: string; ssid: string } | null>(null);

  return (
    <div css={popupStyles.popupStyle(width)}>
      <header css={styles.headerStyle}>
        <h1 css={styles.titleStyle}>{t(t.networkPopup.title)}</h1>
        <div css={styles.controlsStyle}>
          <button
            css={styles.buttonStyle}
            type="button"
            onClick={() => void invoke(repo.network.$invokeMethod('setWifiEnabled', !wifi))}
          >
            {wifi ? t(t.networkPopup.wifiOn) : t(t.networkPopup.wifiOff)}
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
          <span css={styles.captionStyle}>{t(t.networkPopup.connection)}</span>
          <span css={styles.valueStyle}>{network.text}</span>
        </div>
        <div css={styles.cardStyle}>
          <span css={styles.captionStyle}>{t(t.networkPopup.download)}</span>
          <span css={styles.valueStyle}>
            {usage && usage.initialRx !== null
              ? `${formatNumberByUnit(usage.totalRx - usage.initialRx)}B`
              : '—'}
          </span>
        </div>
        <div css={styles.cardStyle}>
          <span css={styles.captionStyle}>{t(t.networkPopup.upload)}</span>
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
        <p css={popupStyles.emptyStyle}>{t(t.networkPopup.poweredOff)}</p>
      ) : points.length === 0 ? (
        <p css={popupStyles.emptyStyle}>{t(t.networkPopup.noNetworks)}</p>
      ) : (
        <ul css={styles.listStyle}>
          {points.map(point => (
            <NetworkItem key={point.path} point={point} onPassword={setPasswordPoint} />
          ))}
        </ul>
      )}
      {passwordPoint && (
        <WifiPasswordDialog point={passwordPoint} onClose={() => setPasswordPoint(null)} />
      )}
    </div>
  );
};
