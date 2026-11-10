import { IconChevronDown, IconChevronUp, IconWifi } from '@/assets/icons';
import { repo } from '@/bridge/repository';
import { Collapsible } from '@/components/common/Collapsible';
import { useInvokeRepo } from '@/hooks/useRepo';
import { defineI18n } from '@simplei18n/core';
import { useI18n } from '@simplei18n/core/react';
import { useState } from 'react';
import * as styles from './NetworkPopup.css';
import type { WifiAccessPoint } from '@/repository/network';

defineI18n(
  yaml => yaml`
  # scope: networkPopup
  connected: 'Connected'
  secured: 'Secured'
  open: 'Open'
  connect: 'Connect'
  disconnect: 'Disconnect'
  enterPassword: 'Enter password'
`,
);

export const NetworkItem = ({
  point,
  onPassword,
}: {
  point: WifiAccessPoint;
  onPassword: (point: WifiAccessPoint) => void;
}) => {
  const { t } = useI18n();
  const invoke = useInvokeRepo();
  const [expanded, setExpanded] = useState(false);

  return (
    <li css={styles.itemStyle}>
      <button
        css={styles.itemButtonStyle}
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <span css={styles.itemIconStyle}>
          <IconWifi />
        </span>
        <span css={styles.itemTextStyle}>
          <span css={styles.itemNameStyle}>{point.ssid}</span>
          <span css={styles.captionStyle}>
            {point.connected && `${t(t.networkPopup.connected)} · `}
            {point.secured ? t(t.networkPopup.secured) : t(t.networkPopup.open)} · {point.strength}%
          </span>
        </span>
        {expanded ? <IconChevronUp /> : <IconChevronDown />}
      </button>
      <Collapsible orientation="vertical" isVisible={expanded}>
        <div css={styles.actionsStyle} inert={!expanded}>
          {point.connected ? (
            <button
              css={styles.buttonStyle}
              type="button"
              onClick={() => void invoke(repo.network.$invokeMethod('disconnectWifi'))}
            >
              {t(t.networkPopup.disconnect)}
            </button>
          ) : (
            <>
              <button
                css={styles.buttonStyle}
                type="button"
                onClick={() =>
                  point.secured && !point.saved
                    ? onPassword(point)
                    : void invoke(repo.network.$invokeMethod('connectWifi', point.path, null))
                }
              >
                {t(t.networkPopup.connect)}
              </button>
              {point.secured && point.saved && (
                <button css={styles.buttonStyle} type="button" onClick={() => onPassword(point)}>
                  {t(t.networkPopup.enterPassword)}
                </button>
              )}
            </>
          )}
        </div>
      </Collapsible>
    </li>
  );
};
