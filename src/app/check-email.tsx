import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { AuthShell } from '../components/AuthShell';
import { Button, Text } from '../components/ui';
import { useCaptcha } from '../components/useCaptcha';
import { errorMessage, notify } from '../lib/notify';
import { supabase } from '../lib/supabase';
import { colors, space } from '../lib/theme';

export default function CheckEmail() {
  const { email } = useLocalSearchParams<{ email?: string }>();
  const [busy, setBusy] = useState(false);
  const captcha = useCaptcha();

  async function resend() {
    if (!email) {
      router.replace('/sign-up');
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email, options: { captchaToken: captcha.token } });
      if (error) throw error;
      notify('Email sent', 'We sent another confirmation link. It can take a minute to arrive.');
    } catch (e) {
      notify('Could not resend', errorMessage(e));
    } finally {
      captcha.reset();
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Check your email to confirm your account">
      <View style={{ backgroundColor: colors.soft, borderColor: colors.border, borderWidth: 1, padding: space.md, borderRadius: 16, marginBottom: space.lg }}>
        <Text style={{ fontSize: 18, lineHeight: 27, color: colors.ink }}>
          We sent a confirmation link to {email ? <Text style={{ fontWeight: 'bold' }}>{email}</Text> : 'your email address'}. Open it to start your
          family shelf.
        </Text>
      </View>
      <Text style={{ color: colors.muted, fontSize: 16, lineHeight: 24, marginBottom: space.lg }}>
        Once you have confirmed, come back here and sign in. If you cannot find the email, check your spam folder.
      </Text>
      <Button title="I have confirmed, sign in" onPress={() => router.replace('/sign-in')} />
      <View style={{ height: space.md }} />
      {captcha.box}
      <Button variant="secondary" title="Send the email again" onPress={resend} loading={busy} disabled={captcha.waiting} />
      <Button variant="ghost" style={{ marginTop: space.sm }} title="Use a different email" onPress={() => router.replace('/sign-up')} />
    </AuthShell>
  );
}
