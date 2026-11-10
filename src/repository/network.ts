import { config } from '@/config';
import { asConnectable, poll, writable } from '@/utils/binding';
import { wrapGioAsync } from '@/utils/promise';
import { execAsync } from 'ags/process';
import AstalNetwork from 'gi://AstalNetwork';
import * as z from 'zod';

const activateAccessPoint = wrapGioAsync(
  (point: AstalNetwork.AccessPoint, password: string | null) => ({
    start: callback => point.activate(password, callback),
    finish: result => point.activate_finish(result),
  }),
);

const deactivateWifi = wrapGioAsync((wifi: AstalNetwork.Wifi) => ({
  start: callback => wifi.deactivate_connection(callback),
  finish: result => wifi.deactivate_connection_finish(result),
}));

const zIpOutput = z.array(
  z.object({
    ifname: z.string(),
    stats64: z.object({
      rx: z.object({ bytes: z.number().finite().nonnegative() }),
      tx: z.object({ bytes: z.number().finite().nonnegative() }),
    }),
  }),
);

type Usage = {
  initialRx: number | null;
  initialTx: number | null;
  totalRx: number;
  totalTx: number;
};

const network = AstalNetwork.get_default();
export type WifiAccessPoint = {
  path: string;
  ssid: string;
  strength: number;
  secured: boolean;
  saved: boolean;
  connected: boolean;
};

const accessPoints = writable<WifiAccessPoint[]>([]);
const wifiEnabled = writable(false);
const wifiError = writable<string | null>(null);
let wifiSignals: (() => void)[] = [];
let pointSignals: (() => void)[] = [];

const updateAccessPoints = () => {
  const wifi = network.wifi;
  wifiEnabled.set(wifi?.enabled ?? false);
  accessPoints.set(
    (wifi?.get_access_points() ?? [])
      .filter(point => !!point.ssid)
      .map(point => ({
        path: point.get_path(),
        ssid: point.ssid!,
        strength: point.strength,
        secured: point.requires_password,
        saved: point.get_connections().length > 0,
        connected: point.get_path() === wifi?.active_access_point?.get_path(),
      }))
      .sort((a, b) => Number(b.connected) - Number(a.connected) || b.strength - a.strength),
  );
};

const watchPoints = () => {
  pointSignals.forEach(disconnect => disconnect());
  pointSignals = (network.wifi?.get_access_points() ?? []).map(point => {
    const id = point.connect('notify', updateAccessPoints);
    return () => point.disconnect(id);
  });
  updateAccessPoints();
};

const watchWifi = () => {
  wifiSignals.forEach(disconnect => disconnect());
  wifiSignals = [];
  const wifi = network.wifi;
  if (wifi) {
    for (const signal of [
      'notify::access-points',
      'notify::active-access-point',
      'notify::enabled',
    ] as const) {
      const id = wifi.connect(signal, watchPoints);
      wifiSignals.push(() => wifi.disconnect(id));
    }
  }
  watchPoints();
};

network.connect('notify::wifi', watchWifi);
watchWifi();

const connectWifi = async (path: string, password: string | null) => {
  const point = network.wifi?.get_access_points().find(item => item.get_path() === path);
  if (!point) {
    return;
  }
  wifiError.set(null);
  try {
    await activateAccessPoint(point, password);
  } catch (error) {
    wifiError.set(String(error));
  }
};

const disconnectWifi = async () => {
  wifiError.set(null);
  try {
    const wifi = network.wifi;
    if (wifi) {
      await deactivateWifi(wifi);
    }
  } catch (error) {
    wifiError.set(String(error));
  }
};

const networkUsage = poll<Usage>(
  {
    initialRx: null,
    initialTx: null,
    totalRx: 0,
    totalTx: 0,
  },
  config().system.updateInterval,
  async prev => {
    const out = await execAsync([
      'ip',
      '-s',
      '-j',
      'link',
      'show',
      config().system.networkInterface,
    ]);
    const ipOutput = zIpOutput.parse(JSON.parse(out));
    const totalRx = ipOutput.reduce((prev, item) => prev + item.stats64.rx.bytes, 0);
    const totalTx = ipOutput.reduce((prev, item) => prev + item.stats64.tx.bytes, 0);

    return {
      initialRx: Math.min(totalRx, prev.initialRx ?? totalRx),
      initialTx: Math.min(totalTx, prev.initialTx ?? totalTx),
      totalTx,
      totalRx,
    };
  },
);

export const networkRepository = asConnectable({
  networkManager: network,
  usage: networkUsage,
  accessPoints,
  wifiEnabled,
  wifiError,
  connectWifi,
  disconnectWifi,
  scanWifi: () => network.wifi?.scan(),
  setWifiEnabled: (enabled: boolean) => {
    if (network.wifi) {
      network.wifi.enabled = enabled;
    }
  },
});
