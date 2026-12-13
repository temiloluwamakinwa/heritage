import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Share, View } from 'react-native';

import { Button, Card, Field, Heading, Text } from '../../components/ui';
import {
  createFamily,
  type FamilyMember,
  joinFamily,
  leaveFamily,
  listMembers,
  regenerateInviteCode,
  removeMember,
} from '../../lib/api';
import { confirm, errorMessage, notify } from '../../lib/notify';
import { useApp } from '../../lib/session';
import { colors, fonts, space } from '../../lib/theme';

export default function FamilyScreen() {
  const { family, myRole, refreshFamily, signOut, session } = useApp();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [members, setMembers] = useState<FamilyMember[]>([]);

  const loadMembers = useCallback(() => {
    if (family) listMembers(family.id).then(setMembers).catch(() => undefined);
  }, [family]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  async function create() {
    if (!name.trim()) return notify('Name your family', 'For example: The Adeyemi Family');
    setBusy(true);
    try {
      await createFamily(name.trim());
      await refreshFamily();
    } catch (e) {
      notify('Could not create family', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function join() {
    if (!code.trim()) return notify('Enter the invite code', 'Ask a family member for their code.');
    setBusy(true);
    try {
      await joinFamily(code);
      await refreshFamily();
    } catch (e) {
      notify('Could not join', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function regenerateCode() {
    if (!family) return;
    const ok = await confirm('Regenerate invite code?', 'The old code will stop working. Anyone you already shared it with will need the new one.');
    if (!ok) return;
    setBusy(true);
    try {
      await regenerateInviteCode(family.id);
      await refreshFamily();
      notify('New invite code ready', 'Share the new code with your family.');
    } catch (e) {
      notify('Could not regenerate the code', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function remove(userId: string) {
    if (!family) return;
    const ok = await confirm('Remove this member?', 'They will lose access to every recording and story in this family.');
    if (!ok) return;
    setBusy(true);
    try {
      await removeMember(family.id, userId);
      loadMembers();
    } catch (e) {
      notify('Could not remove them', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function leave() {
    if (!family) return;
    const ok = await confirm('Leave this family?', 'You will lose access to its recordings and stories.');
    if (!ok) return;
    setBusy(true);
    try {
      await leaveFamily(family.id);
      await refreshFamily();
    } catch (e) {
      notify('Could not leave', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: space.md, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
      {family ? (
        <>
          <Heading sub="Everyone in this circle can listen to, fix and add stories.">{family.name}</Heading>
          <Card>
            <Text style={{ color: colors.muted, fontWeight: '600' }}>Invite code</Text>
            <Text style={{ fontFamily: fonts.mono, fontSize: 28, letterSpacing: 3, color: colors.primary, marginVertical: 8 }}>
              {family.invite_code}
            </Text>
            <Text style={{ color: colors.muted, marginBottom: space.md }}>
              {members.length} member{members.length === 1 ? '' : 's'}. Send this code to relatives, for example on WhatsApp, so they can join.
            </Text>
            <Button
              title="Share invite"
              onPress={() =>
                Share.share({ message: `Join our family stories on MyRoots. Invite code: ${family.invite_code}` }).catch(() => undefined)
              }
            />
            {myRole === 'owner' && (
              <Button variant="ghost" style={{ marginTop: space.sm }} title="Regenerate invite code" onPress={regenerateCode} loading={busy} />
            )}
          </Card>

          <Card>
            <Text style={{ fontFamily: fonts.headingSemi, fontSize: 20, color: colors.ink, marginBottom: space.sm }}>Members</Text>
            {members.map((m) => {
              const isMe = m.user_id === session?.user.id;
              return (
                <View
                  key={m.user_id}
                  style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 }}
                >
                  <Text style={{ color: colors.ink }}>
                    {m.role === 'owner' ? 'Owner' : 'Member'}
                    {isMe ? ' (you)' : ''} · {m.user_id.slice(0, 8)}
                  </Text>
                  {myRole === 'owner' && !isMe && m.role !== 'owner' && (
                    <Button variant="ghost" title="Remove" onPress={() => remove(m.user_id)} disabled={busy} />
                  )}
                </View>
              );
            })}
          </Card>

          <Button variant="ghost" style={{ marginTop: space.sm }} title="Leave this family" onPress={leave} loading={busy} />
        </>
      ) : (
        <>
          <Heading sub="A family circle keeps your recordings and book together.">Family circle</Heading>
          <Card>
            <Text style={{ fontFamily: fonts.headingSemi, fontSize: 22, color: colors.ink, marginBottom: space.sm }}>Create a new circle</Text>
            <Field label="Family name" value={name} onChangeText={setName} placeholder="The Adeyemi Family" />
            <Button title="Create" onPress={create} loading={busy} />
          </Card>
          <Card>
            <Text style={{ fontFamily: fonts.headingSemi, fontSize: 22, color: colors.ink, marginBottom: space.sm }}>Join with a code</Text>
            <Field label="Invite code" value={code} onChangeText={setCode} autoCapitalize="characters" placeholder="ABCD234EFG" />
            <Button title="Join" variant="secondary" onPress={join} loading={busy} />
          </Card>
        </>
      )}

      <View style={{ marginTop: space.lg }}>
        <Text style={{ color: colors.muted, marginBottom: 8 }}>Signed in as {session?.user.email}</Text>
        <Button title="Sign out" variant="ghost" onPress={signOut} />
      </View>
    </ScrollView>
  );
}
