import createCache from '@emotion/cache';
import { CacheProvider, Global } from '@emotion/react';
import { createI18nResource, I18nProvider } from '@simplei18n/core/react';
import { createRoot } from 'react-dom/client';
import { match } from 'ts-pattern';
import { bridgeRenderer, registerImplementations } from './bridge/renderer';
import { RenderAreaProvider } from './components/common/RenderArea';
import { RootProvider } from './components/common/RootProvider';
import { ThemeProvider } from './components/common/ThemeProvider';
import { Overlay } from './components/widgets/Overlay';
import { StatusBar } from './components/widgets/StatusBar';
import { initConfigByValue } from './config';
import { translationLocales } from './i18n';
import locales from './i18n/generated';
import { globalStyle } from './utils/css/global';
import type { InitParams } from './bridge/types';
import type { Root } from 'react-dom/client';

type AppProps = { init: InitParams };
const i18nResource = createI18nResource(locales);

const App = ({ init }: AppProps) => (
  <I18nProvider lang={translationLocales[init.config.locale]} resource={i18nResource}>
    <ThemeProvider>
      <Global styles={[globalStyle]} />
      <RenderAreaProvider surface={init.kind === 'overlay' ? 'overlay' : 'bar'}>
        {match(init)
          .with({ kind: 'status-bar' }, statusBarInit => (
            <StatusBar monitorName={statusBarInit.params.monitor} />
          ))
          .with({ kind: 'overlay' }, () => <Overlay />)
          .with({ kind: 'dock' }, () => null)
          .otherwise(() => null)}
      </RenderAreaProvider>
    </ThemeProvider>
  </I18nProvider>
);

// Initialize debug
window.$debug = (...args) => void bridgeRenderer.debug(args);

// Initialize bridge / initParams
const rootInit = await bridgeRenderer.initParams();
initConfigByValue(rootInit.config);

// Run
createRoot(document.querySelector('main')!).render(
  <RootProvider window={window}>
    <App init={rootInit} />
  </RootProvider>,
);

// Register Zygote
// > To reduce parse overhead, as it is the critical path when creating overlay.
type Child = {
  window: Window;
  root: Root | null;
  cache: ReturnType<typeof createCache> | null;
};
const children = new Map<string, Child>();

const releaseChild = (child: Child) => {
  child.root?.unmount();
  child.root = null;
  child.cache?.sheet.flush();
  child.cache = null;
};

registerImplementations({
  zygoteFork({ id, initParams }) {
    let child = children.get(id);
    if (!child || child.window.closed) {
      const childWindow = window.open(`about:blank?${id}`, '');
      if (!childWindow) {
        return;
      }
      child = { window: childWindow, root: null, cache: null };
      children.set(id, child);
    }

    releaseChild(child);
    const root = createRoot(child.window.document.body);
    const cache = createCache({
      key: id,
      container: child.window.document.head,
    });

    child.root = root;
    child.cache = cache;
    root.render(
      <CacheProvider value={cache}>
        <RootProvider window={child.window}>
          <App init={initParams} />
        </RootProvider>
      </CacheProvider>,
    );
  },
  zygoteRelease({ id }) {
    const child = children.get(id);
    if (!child) {
      return;
    }

    releaseChild(child);
  },
});
