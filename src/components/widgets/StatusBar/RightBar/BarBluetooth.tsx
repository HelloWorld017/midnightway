import { IconBluetooth } from '@/assets/icons';
import { repo } from '@/bridge/repository';
import { useRepo } from '@/hooks/useRepo';
import { useToolkitPopup } from '../hooks/useToolkitPopup';
import * as styles from './BarNotification.css';

export const BarBluetooth = () => {
  const state = useRepo(repo.bluetooth.state);
  const onClick = useToolkitPopup('bluetooth', 'right');
  const count = state?.devices.filter(device => device.connected).length ?? 0;

  if (!state?.powered) {
    return null;
  }

  return (
    <button
      css={styles.notificationIconStyle}
      type="button"
      aria-label={`Bluetooth, ${count} connected`}
      onClick={onClick}
    >
      <IconBluetooth />
      {count > 0 && <span css={styles.badgeStyle}>{count}</span>}
    </button>
  );
};
