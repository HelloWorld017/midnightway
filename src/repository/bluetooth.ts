import { asConnectable, writable } from '@/utils/binding';
import { wrapGioAsync } from '@/utils/promise';
import AstalBluetooth from 'gi://AstalBluetooth';
import GLib from 'gi://GLib';
import Gio from 'gi://Gio';

type Device = {
  address: string;
  adapter: string;
  alias: string;
  name: string;
  connected: boolean;
  connecting: boolean;
  paired: boolean;
  battery_percentage: number;
  connect(signal: string, callback: () => void): number;
  disconnect(id: number): void;
  connect_device(callback: Gio.AsyncReadyCallback<Device>): void;
  connect_device_finish(result: Gio.AsyncResult): void;
  disconnect_device(callback: Gio.AsyncReadyCallback<Device>): void;
  disconnect_device_finish(result: Gio.AsyncResult): void;
};

type Adapter = {
  powered: boolean;
  discovering: boolean;
  start_discovery(): void;
  stop_discovery(): void;
  remove_device(device: Device): void;
  connect(signal: string, callback: () => void): number;
  disconnect(id: number): void;
};

type Bluetooth = {
  is_powered: boolean;
  adapter: Adapter | null;
  devices: Device[];
  connect(signal: string, callback: () => void): number;
};

const connectDevice = wrapGioAsync((device: Device) => ({
  start: callback => device.connect_device(callback),
  finish: result => device.connect_device_finish(result),
}));

const disconnectDevice = wrapGioAsync((device: Device) => ({
  start: callback => device.disconnect_device(callback),
  finish: result => device.disconnect_device_finish(result),
}));

const callBluez = wrapGioAsync(
  (
    connection: Gio.DBusConnection,
    path: string,
    iface: string,
    method: string,
    args: GLib.Variant | null,
  ) => ({
    start: callback =>
      connection.call(
        'org.bluez',
        path,
        iface,
        method,
        args,
        null,
        Gio.DBusCallFlags.NONE,
        120000,
        null,
        callback,
      ),
    finish: result => connection.call_finish(result),
  }),
);

export type BluetoothDevice = {
  address: string;
  name: string;
  connected: boolean;
  connecting: boolean;
  paired: boolean;
  battery: number;
};

export type BluetoothPrompt = {
  kind: 'pin' | 'passkey' | 'confirm' | 'display';
  device: string;
  code?: string;
};

const bluetooth = AstalBluetooth.get_default() as Bluetooth;
const state = writable({
  powered: false,
  available: false,
  discovering: false,
  devices: [] as BluetoothDevice[],
});
const error = writable<string | null>(null);
const prompt = writable<BluetoothPrompt | null>(null);
let deviceSignals: (() => void)[] = [];
let adapterSignal: (() => void) | null = null;
let pending: Gio.DBusMethodInvocation | null = null;

const update = () => {
  state.set({
    powered: bluetooth.is_powered,
    available: !!bluetooth.adapter,
    discovering: bluetooth.adapter?.discovering ?? false,
    devices: bluetooth.devices
      .map(device => ({
        address: device.address,
        name: device.alias || device.name || device.address,
        connected: device.connected,
        connecting: device.connecting,
        paired: device.paired,
        battery: device.battery_percentage,
      }))
      .sort(
        (a, b) =>
          Number(b.connected) - Number(a.connected) ||
          Number(b.paired) - Number(a.paired) ||
          a.name.localeCompare(b.name),
      ),
  });
};

const watchDevices = () => {
  deviceSignals.forEach(disconnect => disconnect());
  deviceSignals = bluetooth.devices.map(device => {
    const id = device.connect('notify', update);
    return () => device.disconnect(id);
  });
  update();
};

const watchAdapter = () => {
  adapterSignal?.();
  const adapter = bluetooth.adapter;
  if (adapter) {
    const id = adapter.connect('notify', update);
    adapterSignal = () => adapter.disconnect(id);
  } else {
    adapterSignal = null;
  }
  update();
};

bluetooth.connect('notify::devices', watchDevices);
bluetooth.connect('notify::adapters', watchAdapter);
bluetooth.connect('notify::is-powered', update);
watchDevices();
watchAdapter();

const agentPath = '/dev/nenw/midnightway/bluetooth_agent';
const agentXml = `<node><interface name="org.bluez.Agent1">
  <method name="Release"/><method name="Cancel"/>
  <method name="RequestPinCode"><arg type="o" direction="in"/><arg type="s" direction="out"/></method>
  <method name="RequestPasskey"><arg type="o" direction="in"/><arg type="u" direction="out"/></method>
  <method name="RequestConfirmation"><arg type="o" direction="in"/><arg type="u" direction="in"/></method>
  <method name="RequestAuthorization"><arg type="o" direction="in"/></method>
  <method name="AuthorizeService"><arg type="o" direction="in"/><arg type="s" direction="in"/></method>
  <method name="DisplayPinCode"><arg type="o" direction="in"/><arg type="s" direction="in"/></method>
  <method name="DisplayPasskey"><arg type="o" direction="in"/><arg type="u" direction="in"/><arg type="q" direction="in"/></method>
</interface></node>`;

let bus: Gio.DBusConnection | null = null;
let agent: Gio.DBusExportedObject | null = null;
let agentRegistration: Promise<void> | null = null;
const call = (path: string, iface: string, method: string, args: GLib.Variant | null) => {
  const connection = bus;
  if (!connection) {
    throw new Error('Bluetooth agent is unavailable');
  }
  return callBluez(connection, path, iface, method, args);
};

const request = (
  kind: 'pin' | 'passkey' | 'confirm',
  path: string,
  invocation: Gio.DBusMethodInvocation,
  code?: string,
) => {
  if (pending) {
    pending.return_dbus_error('org.bluez.Error.Canceled', 'Canceled');
  }
  pending = invocation;
  const device = bluetooth.devices.find(
    item => `${item.adapter}/dev_${item.address.replaceAll(':', '_')}` === path,
  );
  prompt.set({ kind, device: device?.alias || device?.address || path, code });
};

const registerAgent = async () => {
  bus = Gio.bus_get_sync(Gio.BusType.SYSTEM, null);
  agent = Gio.DBusExportedObject.wrapJSObject(agentXml, {
    Release() {
      agent?.unexport();
      agent = null;
      agentRegistration = null;
      pending = null;
      prompt.set(null);
    },
    Cancel() {
      pending = null;
      prompt.set(null);
    },
    RequestPinCodeAsync([path]: [string], invocation: Gio.DBusMethodInvocation) {
      request('pin', path, invocation);
    },
    RequestPasskeyAsync([path]: [string], invocation: Gio.DBusMethodInvocation) {
      request('passkey', path, invocation);
    },
    RequestConfirmationAsync([path, key]: [string, number], invocation: Gio.DBusMethodInvocation) {
      request('confirm', path, invocation, String(key).padStart(6, '0'));
    },
    RequestAuthorizationAsync([path]: [string], invocation: Gio.DBusMethodInvocation) {
      request('confirm', path, invocation);
    },
    AuthorizeServiceAsync([path]: [string], invocation: Gio.DBusMethodInvocation) {
      request('confirm', path, invocation);
    },
    DisplayPinCode([path, pin]: [string, string]) {
      const device = bluetooth.devices.find(
        item => `${item.adapter}/dev_${item.address.replaceAll(':', '_')}` === path,
      );
      prompt.set({ kind: 'display', device: device?.alias || path, code: pin });
    },
    DisplayPasskey([path, key]: [string, number]) {
      const device = bluetooth.devices.find(
        item => `${item.adapter}/dev_${item.address.replaceAll(':', '_')}` === path,
      );
      prompt.set({
        kind: 'display',
        device: device?.alias || path,
        code: String(key).padStart(6, '0'),
      });
    },
  });
  agent.export(bus, agentPath);
  try {
    await call(
      '/org/bluez',
      'org.bluez.AgentManager1',
      'RegisterAgent',
      new GLib.Variant('(os)', [agentPath, 'KeyboardDisplay']),
    );
  } catch (reason) {
    agent.unexport();
    agent = null;
    throw reason;
  }
};

const ensureAgent = () => {
  if (!agentRegistration) {
    agentRegistration = registerAgent().catch(reason => {
      agentRegistration = null;
      throw reason;
    });
  }
  return agentRegistration;
};

const respond = (value: string | null) => {
  const current = prompt.peek();
  if (pending) {
    if (value === null) {
      pending.return_dbus_error('org.bluez.Error.Rejected', 'Rejected');
    } else if (current?.kind === 'pin') {
      pending.return_value(new GLib.Variant('(s)', [value]));
    } else if (current?.kind === 'passkey') {
      pending.return_value(new GLib.Variant('(u)', [Number(value)]));
    } else {
      pending.return_value(null);
    }
  }
  pending = null;
  prompt.set(null);
};

const perform = async (action: () => void | Promise<void>) => {
  error.set(null);
  try {
    await action();
  } catch (reason) {
    error.set(String(reason));
  }
};

export const bluetoothRepository = asConnectable({
  state,
  error,
  prompt,
  respond,
  setPowered: (powered: boolean) =>
    perform(() => {
      if (bluetooth.adapter) {
        bluetooth.adapter.powered = powered;
      }
    }),
  scan: () =>
    perform(() => {
      const adapter = bluetooth.adapter;
      if (adapter?.discovering) {
        adapter.stop_discovery();
      } else {
        adapter?.start_discovery();
      }
    }),
  connectDevice: (address: string) =>
    perform(async () => {
      const device = bluetooth.devices.find(item => item.address === address);
      if (!device) {
        return;
      }
      if (!device.paired) {
        await ensureAgent();
        await call(
          `${device.adapter}/dev_${address.replaceAll(':', '_')}`,
          'org.bluez.Device1',
          'Pair',
          null,
        );
      }
      if (!device.connected) {
        await connectDevice(device);
      }
      prompt.set(null);
    }),
  disconnectDevice: (address: string) =>
    perform(async () => {
      const device = bluetooth.devices.find(item => item.address === address);
      if (device) {
        await disconnectDevice(device);
      }
    }),
  removeDevice: (address: string) =>
    perform(() => {
      const device = bluetooth.devices.find(item => item.address === address);
      if (device) {
        bluetooth.adapter?.remove_device(device);
      }
    }),
});
