import { router } from 'expo-router';
import { ScrollView, Share, Text, View } from 'react-native';
import { confirm } from '../../components/confirm';
import { Avatar, Button, Card, Chip, ChipRow, Label, s } from '../../components/ui';
import { useStore } from '../../data/store';
import { space } from '../../theme';

export default function Me() {
  const { me, blockedIds, dadById, unblock, deleteAccount, signOut, mode } = useStore();
  if (!me) return null;

  const invite = () =>
    Share.share({
      message:
        "I found an app for dads to meet other dads nearby: playdates, nights out, and people who get it. I think you'd like it. Join me on Brthr (beta): https://brthr.app" /* placeholder link until the beta invite link exists */,
    });

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Card style={{ alignItems: 'center' }}>
        <Avatar name={me.name} photo={me.photos?.[0]} size={72} />
        <Text style={[s.h1, { marginTop: space.md }]}>{me.name}</Text>
        <Text style={s.muted}>
          {me.neighborhood} · kids {me.kids.join(', ')}
        </Text>
        {!!me.bio && <Text style={[s.body, { marginTop: space.md, textAlign: 'center' }]}>{me.bio}</Text>}
        <View style={{ alignSelf: 'stretch' }}>
          <Button title="Edit profile" kind="secondary" onPress={() => router.push('/edit-profile')} />
        </View>
      </Card>

      <Card>
        <Text style={s.h2}>Invite a dad</Text>
        <Text style={[s.muted, { marginTop: 4 }]}>
          Know a dad who could use more friends? Partners can send this too.
        </Text>
        <Button title="Send an invite" onPress={invite} />
      </Card>

      {blockedIds.length > 0 && (
        <Card>
          <Label>Blocked</Label>
          <ChipRow>
            {blockedIds.map((id) => (
              <Chip
                key={id}
                label={`${dadById(id)?.name ?? 'Someone'} · unblock`}
                onPress={() => confirm('Unblock?', 'They will be able to see and message you again.', 'Unblock', () => unblock(id), false)}
              />
            ))}
          </ChipRow>
        </Card>
      )}

      {mode === 'supabase' && <Button title="Sign out" kind="secondary" onPress={signOut} />}
      <Button
        title="Delete my account"
        kind="danger"
        onPress={() =>
          confirm('Delete your account?', 'This removes your profile, meetups and chats. It cannot be undone.', 'Delete', deleteAccount)
        }
      />
      <Text style={[s.muted, { textAlign: 'center', marginTop: space.lg, fontSize: 12 }]}>Brthr beta 0.1</Text>
    </ScrollView>
  );
}
