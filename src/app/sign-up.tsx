import { Redirect, router } from 'expo-router';
import React, { useState } from 'react';
import { Platform, View } from 'react-native';

import { AuthShell, Notice } from '../components/AuthShell';
import { Button, Field, PasswordToggle, Text } from '../components/ui';
import { errorMessage, notify } from '../lib/notify';
import { useApp } from '../lib/session';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { colors, space } from '../lib/theme';

const MIN_PASSWORD = 8;

export default function SignUp() {
  const { session } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  if (session) return <Redirect href="/(tabs)" />;

  const mismatch = confirm.length > 0 && password !== confirm;

  async function submit() {
    if (!name.trim() || !email.trim()) {
      notify('Check your details', 'Please enter your full name and email.');
      return;
    }
    if (password.length < MIN_PASSWORD) {
      notify('Password too short', `Use at least ${MIN_PASSWORD} characters.`);
      return;
    }
    if (password !== confirm) {
      notify('Passwords do not match', 'Please check both password fields.');
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: name.trim() },
          emailRedirectTo: Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : undefined,
        },
      });
      if (error) throw error;
      // With email confirmation on there is no session yet. With it off, the session listener signs the user straight in.
      if (!data.session) {
        router.replace({ pathname: '/check-email', params: { email: email.trim() } });
      }
    } catch (e) {
      notify('Could not create account', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      eyebrow="MyRoots · Create account"
      title="Start your family storybook"
      subtitle="Keep your elders' stories safe, private, and preserved in their own words, ready for every generation to read and hear."
    >
      {!isSupabaseConfigured && <Notice>This build has no backend configured yet. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.</Notice>}
      <Field label="Full name" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" />
      <Field label="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!show}
        autoCapitalize="none"
        autoComplete="new-password"
        right={<PasswordToggle visible={show} onToggle={() => setShow(!show)} />}
      />
      <Text style={{ color: colors.muted, fontSize: 14, marginTop: -space.sm, marginBottom: space.md }}>Use at least {MIN_PASSWORD} characters.</Text>
      <Field
        label="Confirm password"
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry={!show}
        autoCapitalize="none"
        autoComplete="new-password"
        right={<PasswordToggle visible={show} onToggle={() => setShow(!show)} />}
      />
      {mismatch && (
        <Text style={{ color: colors.danger, fontSize: 14, marginTop: -space.sm, marginBottom: space.md }}>
          Passwords do not match yet. Please check both fields.
        </Text>
      )}
      <Button title="Create account" onPress={submit} loading={busy} />
      <Button variant="ghost" style={{ marginTop: space.sm }} title="I already have an account, sign in" onPress={() => router.replace('/sign-in')} />
      <Text style={{ color: colors.muted, fontSize: 14, marginTop: space.lg, lineHeight: 21 }}>
        By continuing, you agree to the{' '}
        <Text onPress={() => router.push('/terms')} style={{ color: colors.primary, textDecorationLine: 'underline' }}>
          Terms
        </Text>{' '}
        and{' '}
        <Text onPress={() => router.push('/privacy')} style={{ color: colors.primary, textDecorationLine: 'underline' }}>
          Privacy Policy
        </Text>
        . MyRoots is currently in beta.
      </Text>
      <View style={{ marginTop: space.md, gap: 6 }}>
        <Text style={{ color: colors.muted, fontSize: 15 }}>🔒  Private to your family</Text>
        <Text style={{ color: colors.muted, fontSize: 15 }}>🗣  Works in Yoruba, Igbo, Hausa, and Pidgin</Text>
      </View>
    </AuthShell>
  );
}
