import React, { useMemo } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

export type TurnstileProps = { siteKey: string; onToken: (token: string | null) => void };

// Cloudflare checks which site the box is shown on, so the phone app borrows the web app's address.
const SITE = 'https://myroots.expo.app';

/** Cloudflare's "not a robot" box. Turnstile.web.tsx is the browser version. */
export function Turnstile({ siteKey, onToken }: TurnstileProps) {
  const source = useMemo(
    () => ({
      baseUrl: SITE,
      html: `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style><div id="box"></div>
<script>
  function tell(t){ window.ReactNativeWebView.postMessage(JSON.stringify({ token: t })); }
  function ready(){ turnstile.render('#box', { sitekey: ${JSON.stringify(siteKey).replace(/</g, '\\u003c')}, theme: 'light',
    callback: tell, 'expired-callback': function(){ tell(null); }, 'error-callback': function(){ tell(null); } }); }
</script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=ready" async defer></script>`,
    }),
    [siteKey],
  );

  return (
    <View style={{ height: 70, overflow: 'hidden' }}>
      <WebView
        source={source}
        style={{ backgroundColor: 'transparent' }}
        scrollEnabled={false}
        javaScriptEnabled
        domStorageEnabled
        originWhitelist={['https://*', 'about:*']}
        onMessage={(e) => {
          try {
            onToken(JSON.parse(e.nativeEvent.data).token ?? null);
          } catch {
            onToken(null);
          }
        }}
      />
    </View>
  );
}
