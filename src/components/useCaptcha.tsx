import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { captchaSiteKey } from '../lib/passwordAuth';
import { colors, space } from '../lib/theme';
import { Turnstile } from './Turnstile';
import { Text } from './ui';

/**
 * The "not a robot" box for the sign-in screens. It shows only once a site key
 * is saved on the server, so CAPTCHA can be switched on without a new app build.
 */
export function useCaptcha() {
  const [siteKey, setSiteKey] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    captchaSiteKey().then(setSiteKey).catch(() => undefined);
  }, [round]);

  /** Each token works once, so ask for a fresh one after every attempt. */
  const reset = useCallback(() => {
    setToken(null);
    setRound((r) => r + 1);
  }, []);

  return {
    token: token ?? undefined,
    waiting: siteKey !== null && token === null,
    reset,
    box: siteKey ? (
      <View style={{ marginBottom: space.md }}>
        <Turnstile key={`${siteKey}-${round}`} siteKey={siteKey} onToken={setToken} />
        {token === null ? <Text style={{ color: colors.muted, fontSize: 14 }}>Checking that you are not a robot. This needs an internet connection.</Text> : null}
      </View>
    ) : null,
  };
}
