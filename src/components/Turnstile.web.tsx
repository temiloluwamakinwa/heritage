import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';

import type { TurnstileProps } from './Turnstile';

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

type Api = { render: (el: HTMLElement, options: Record<string, unknown>) => string; remove: (id: string) => void };
let loading: Promise<Api> | undefined;

function load(): Promise<Api> {
  loading ??= new Promise<Api>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SCRIPT;
    s.onload = () => resolve((window as unknown as { turnstile: Api }).turnstile);
    s.onerror = () => {
      loading = undefined;
      s.remove();
      reject(new Error('The "not a robot" check could not load.'));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export function Turnstile({ siteKey, onToken }: TurnstileProps) {
  const box = useRef<React.ComponentRef<typeof View>>(null);
  const report = useRef(onToken);
  report.current = onToken;

  useEffect(() => {
    let id: string | undefined;
    let gone = false;
    load()
      .then((api) => {
        if (gone || !box.current) return;
        id = api.render(box.current as unknown as HTMLElement, {
          sitekey: siteKey,
          theme: 'light',
          callback: (token: string) => report.current(token),
          'expired-callback': () => report.current(null),
          'error-callback': () => report.current(null),
        });
      })
      .catch(() => report.current(null));
    return () => {
      gone = true;
      if (id) load().then((api) => api.remove(id!)).catch(() => undefined);
    };
  }, [siteKey]);

  return <View ref={box} style={{ minHeight: 66 }} />;
}
