import type Gio from 'gi://Gio';

export const wrapGioAsync =
  <Args extends unknown[], T>(
    create: (...args: Args) => {
      start: (callback: Gio.AsyncReadyCallback<unknown>) => void;
      finish: (result: Gio.AsyncResult) => T;
    },
  ): ((...args: Args) => Promise<T>) =>
  (...args) =>
    new Promise((resolve, reject) => {
      const { start, finish } = create(...args);
      start((_source, result) => {
        try {
          resolve(finish(result));
        } catch (error) {
          reject(error);
        }
      });
    });
