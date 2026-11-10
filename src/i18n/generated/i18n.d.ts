declare module '@simplei18n/core' {
  import type { TranslationDescriptor } from '@simplei18n/core'

  interface I18nConfig {
    locales: "en_US" | "ko_KR";
    defaultLocale: "en_US";
  }

  interface TranslationMap {
    bluetoothPopup: {
      /** Allow pairing? */
      allowPairing: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Cancel */
      cancel: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Close */
      close: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Confirm */
      confirm: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Confirm code {code} */
      confirmCode: TranslationDescriptor<{ interpolations: "code", tags: never }>;
      /** Connect */
      connect: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Connected */
      connected: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Connecting */
      connecting: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Disconnect */
      disconnect: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Enter this code on the device: {code} */
      enterCode: TranslationDescriptor<{ interpolations: "code", tags: never }>;
      /** No Bluetooth adapter */
      noAdapter: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** No devices found */
      noDevices: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Not paired */
      notPaired: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Off */
      off: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** On */
      on: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Paired */
      paired: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Bluetooth pairing */
      pairing: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Passkey */
      passkey: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** PIN code */
      pin: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Bluetooth is off */
      poweredOff: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Remove */
      remove: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Scan */
      scan: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Stop scan */
      stopScan: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Bluetooth */
      title: TranslationDescriptor<{ interpolations: never, tags: never }>;
    };
    calendar: {
      /** {year} / {month} */
      input: TranslationDescriptor<{ interpolations: "month" | "year", tags: never }>;
    };
    controlCenter: {
      /** Bluetooth */
      bluetooth: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Off */
      bluetoothOff: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** On */
      bluetoothOn: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Network */
      network: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Connected */
      networkConnected: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Local Only */
      networkConnectedWithoutGlobal: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Connecting */
      networkConnecting: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Not Connected */
      networkDisconnected: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Disconnecting */
      networkDisconnecting: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Reboot */
      powerReboot: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Shutdown */
      powerShutdown: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Suspend */
      powerSuspend: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Session {hours}h {minutes}m {seconds}s */
      sessionDuration: TranslationDescriptor<{ interpolations: "hours" | "minutes" | "seconds", tags: never }>;
      /** Lock */
      sessionLock: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Log Off */
      sessionLogoff: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Silent Mode */
      silentMode: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Slide to {action} */
      slideTo: TranslationDescriptor<{ interpolations: "action", tags: never }>;
    };
    networkPopup: {
      /** Cancel */
      cancel: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Connect */
      connect: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Connect to {ssid} */
      connectTo: TranslationDescriptor<{ interpolations: "ssid", tags: never }>;
      /** Connected */
      connected: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Connection */
      connection: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Disconnect */
      disconnect: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Download */
      download: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Enter password */
      enterPassword: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** No networks found */
      noNetworks: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Open */
      open: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Password */
      password: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Wi-Fi is off */
      poweredOff: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Secured */
      secured: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Internet */
      title: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Upload */
      upload: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Wi-Fi Off */
      wifiOff: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Wi-Fi On */
      wifiOn: TranslationDescriptor<{ interpolations: never, tags: never }>;
    };
    notification: {
      /** Clear All */
      clearAll: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Playing Media */
      media: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** No notifications. */
      noNotification: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** Notification */
      notification: TranslationDescriptor<{ interpolations: never, tags: never }>;
      /** System Tray */
      tray: TranslationDescriptor<{ interpolations: never, tags: never }>;
    };
  }
}

declare global {
  module '*.i18n.yaml' {
    import type { Locale } from '@simplei18n/core';
    const locale: Locale;
    export default locale;
  }
}

export {}
