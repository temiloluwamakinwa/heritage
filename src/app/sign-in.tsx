import { Redirect, router } from 'expo-router';
import React, { useState } from 'react';

import { AuthShell, Notice } from '../components/AuthShell';
import { Button, Field, PasswordToggle, Text } from '../components/ui';
import { useCaptcha } from '../components/useCaptcha';
import { errorMessage, notify } from '../lib/notify';
import { useApp } from '../lib/session';
import { AuthError, signInWithPassword } from '../lib/passwordAuth';
import { isSupabaseConfigured } from '../lib/supabase';
import { colors, space } from '../lib/theme';

export default function SignIn() {
  const { session } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const captcha = useCaptcha();

  if (session) return <Redirect href="/(tabs)" />;

  async function submit() {
    if (!email.trim() || !password) {
      notify('Check your details', 'Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      await signInWithPassword(email.trim(), password, captcha.token);
    } catch (e) {
      captcha.reset();
      if (e instanceof AuthError && e.code === 'email_not_confirmed') {
        router.push({ pathname: '/check-email', params: { email: email.trim() } });
        return;
      }
      notify('Could not sign in', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to open your family shelf.">
      {!isSupabaseConfigured && <Notice>This build has no backend configured yet. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.</Notice>}
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!show}
        autoComplete="password"
        right={<PasswordToggle visible={show} onToggle={() => setShow(!show)} />}
      />
      {captcha.box}
      <Button title="Sign in" onPress={submit} loading={busy} disabled={captcha.waiting} />
      <Button variant="ghost" style={{ marginTop: space.sm }} title="Create a new account" onPress={() => router.replace('/sign-up')} />
      <Text style={{ color: colors.muted, fontSize: 14, marginTop: space.lg, lineHeight: 21 }}>
        Beta version. Recordings and transcripts are private to your family circle. Transcripts are machine drafts and may contain
        mistakes, so please check them while you listen.
      </Text>
    </AuthShell>
  );
}
