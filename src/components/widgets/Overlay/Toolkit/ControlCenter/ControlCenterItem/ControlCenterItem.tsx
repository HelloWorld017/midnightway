import { IconBluetooth } from '@/assets/icons';
import { repo } from '@/bridge/repository';
import { useNetworkState } from '@/components/widgets/StatusBar/hooks/useNetworkState';
import { useLatestCallback } from '@/hooks/useLatestCallback';
import { useInvokeRepo, useRepo } from '@/hooks/useRepo';
import { defineI18n } from '@simplei18n/core';
import { useI18n } from '@simplei18n/core/react';
import { useMemo } from 'react';
import { match } from 'ts-pattern';
import { ControlCenterItemButton } from './ControlCenterItemButton';
import { ControlCenterItemIconButton } from './ControlCenterItemIconButton';
import { ControlCenterItemSlider } from './ControlCenterItemSlider';
import { ControlCenterItemToggle } from './ControlCenterItemToggle';
import type { ControlCenterItem as ControlCenterItemType } from '@/config/schema';

defineI18n(
  yaml => yaml`
  # scope: controlCenter
  bluetooth: 'Bluetooth'
  bluetoothOn: 'On'
  bluetoothOff: 'Off'
  network: 'Network'
  silentMode: 'Silent Mode'
`,
);

type ControlCenterItemNetworkProps = { item: ControlCenterItemType & { kind: 'network' } };
const ControlCenterItemNetwork = ({ item }: ControlCenterItemNetworkProps) => {
  const { ts } = useI18n();
  const { isConnected, icon, text } = useNetworkState();
  const wifi = useRepo(repo.network.wifiEnabled);
  const invoke = useInvokeRepo();
  const toggleItem = useMemo(
    (): ControlCenterItemType & { kind: 'toggle' } => ({
      id: item.id,
      kind: 'toggle',
      icon: '',
      title: text,
      description: ts(ts.controlCenter.network),
      activateCommand: '',
      deactivateCommand: '',
      state: { kind: 'default', defaultState: false },
    }),
    [item, text, ts],
  );

  return (
    <ControlCenterItemToggle
      item={toggleItem}
      icon={icon}
      state={isConnected}
      onToggle={() => {
        if (wifi === isConnected) {
          void invoke(repo.network.$invokeMethod('setWifiEnabled', !wifi));
        }
      }}
    />
  );
};

const ControlCenterItemBluetooth = ({
  item,
}: {
  item: ControlCenterItemType & { kind: 'bluetooth' };
}) => {
  const { ts } = useI18n();
  const state = useRepo(repo.bluetooth.state);
  const invoke = useInvokeRepo();
  const toggleItem = useMemo(
    (): ControlCenterItemType & { kind: 'toggle' } => ({
      id: item.id,
      kind: 'toggle',
      icon: '',
      title: state?.powered ? ts(ts.controlCenter.bluetoothOn) : ts(ts.controlCenter.bluetoothOff),
      description: ts(ts.controlCenter.bluetooth),
      activateCommand: '',
      deactivateCommand: '',
      state: { kind: 'default', defaultState: false },
    }),
    [item.id, state?.powered, ts],
  );

  return (
    <ControlCenterItemToggle
      item={toggleItem}
      icon={<IconBluetooth />}
      state={state?.powered ?? false}
      onToggle={next => void invoke(repo.bluetooth.$invokeMethod('setPowered', next))}
    />
  );
};

type ControlCenterItemSilentProps = { item: ControlCenterItemType & { kind: 'silent' } };
const ControlCenterItemSilent = ({ item }: ControlCenterItemSilentProps) => {
  const { ts } = useI18n();
  const isSilentMode = useRepo(repo.notification.dontDisturb);

  const invoke = useInvokeRepo();
  const setSilentMode = useLatestCallback((nextValue: boolean) => {
    void invoke(repo.notification.$invokeMethod('set_dont_disturb', nextValue));
  });

  const toggleItem = useMemo(
    (): ControlCenterItemType & { kind: 'toggle' } => ({
      id: item.id,
      kind: 'toggle',
      icon: 'circle-slash',
      title: ts(ts.controlCenter.silentMode),
      description: '',
      activateCommand: '',
      deactivateCommand: '',
      state: { kind: 'default', defaultState: false },
    }),
    [item, ts],
  );

  return (
    <ControlCenterItemToggle
      item={toggleItem}
      state={isSilentMode ?? false}
      onToggleUpdate={setSilentMode}
    />
  );
};

type ControlCenterItemVolumeSliderProps = {
  item: ControlCenterItemType & { kind: 'volume-slider' };
};

const ControlCenterItemVolumeSlider = ({ item }: ControlCenterItemVolumeSliderProps) => {
  const mute = useRepo(repo.sound.defaultSpeaker.mute);
  const volumeFloat = useRepo(repo.sound.defaultSpeaker.volume);
  const volume = (volumeFloat ?? 0) * 100;

  const invoke = useInvokeRepo();
  const setVolume = useLatestCallback((nextVolumePercent: number) => {
    if (mute && nextVolumePercent > 0) {
      void invoke(repo.sound.defaultSpeaker.$invokeMethod('set_mute', false));
    }

    const nextVolumeFloat = nextVolumePercent / 100;
    void invoke(repo.sound.defaultSpeaker.$invokeMethod('set_volume', nextVolumeFloat));
  });

  const sliderItem = useMemo(
    (): ControlCenterItemType & { kind: 'slider' } => ({
      id: item.id,
      kind: 'slider',
      icon: 'speaker',
      state: { kind: 'default', defaultState: 0 },
      command: '',
    }),
    [item],
  );

  return <ControlCenterItemSlider item={sliderItem} state={volume} onChangeUpdate={setVolume} />;
};

export const ControlCenterItem = ({ item }: { item: ControlCenterItemType }) =>
  match(item)
    .with({ kind: 'button' }, button => <ControlCenterItemButton item={button} />)
    .with({ kind: 'icon-button' }, iconButton => <ControlCenterItemIconButton item={iconButton} />)
    .with({ kind: 'toggle' }, toggle => <ControlCenterItemToggle item={toggle} />)
    .with({ kind: 'slider' }, slider => <ControlCenterItemSlider item={slider} />)
    .with({ kind: 'network' }, network => <ControlCenterItemNetwork item={network} />)
    .with({ kind: 'silent' }, silent => <ControlCenterItemSilent item={silent} />)
    .with({ kind: 'volume-slider' }, volume => <ControlCenterItemVolumeSlider item={volume} />)
    .with({ kind: 'bluetooth' }, bluetooth => <ControlCenterItemBluetooth item={bluetooth} />)
    .exhaustive();
