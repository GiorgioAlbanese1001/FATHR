import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { confirm, notify } from '../../components/confirm';
import { Avatar, Button, Card, Chip, ChipRow, Empty, Label, SampleTag, s } from '../../components/ui';
import { milesBetween } from '../../data/places';
import { useStore } from '../../data/store';
import { space } from '../../theme';

const REASONS = ['Inappropriate messages', 'Fake profile', 'Made me feel unsafe', 'Spam or selling', 'Something else'];

export default function DadProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { dadById, me, openDirectChat, block, report } = useStore();
  const [reporting, setReporting] = useState(false);
  const dad = dadById(id);
  if (!dad) return <Empty text="This profile isn't available." />;
  const miles = me ? milesBetween(me.neighborhood, dad.neighborhood) : null;
  const shared = me ? dad.interests.filter((i) => me.interests.includes(i)) : [];

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Stack.Screen options={{ title: dad.name }} />
      <Card style={{ alignItems: 'center' }}>
        <Avatar name={dad.name} photo={dad.photos?.[0]} size={84} />
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: space.md }}>
          <Text style={s.h1}>{dad.name}</Text>
          {dad.sample && <SampleTag />}
        </View>
        <Text style={s.muted}>
          {dad.neighborhood}
          {miles != null ? ` · about ${Math.max(1, Math.round(miles))} mi away` : ''}
        </Text>
        <Text style={[s.body, { marginTop: space.md, textAlign: 'center' }]}>{dad.bio}</Text>
      </Card>

      {(dad.photos?.length ?? 0) > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space.md }}>
          {dad.photos.map((p) => (
            <Image key={p} source={{ uri: p }} style={{ width: 200, height: 250, borderRadius: 12, marginRight: space.sm }} contentFit="cover" />
          ))}
        </ScrollView>
      )}

      <Card>
        <Label>Kids</Label>
        <ChipRow>
          {dad.kids.map((k) => (
            <Chip key={k} label={k === 'Expecting' ? 'Expecting' : `${k} yrs`} />
          ))}
        </ChipRow>
        <View style={{ height: space.md }} />
        <Label>Looking for</Label>
        <ChipRow>
          {dad.lookingFor.map((l) => (
            <Chip key={l} label={l} />
          ))}
        </ChipRow>
        <View style={{ height: space.md }} />
        <Label>Interests{shared.length ? ` · ${shared.length} in common` : ''}</Label>
        <ChipRow>
          {dad.interests.map((i) => (
            <Chip key={i} label={i} selected={shared.includes(i)} />
          ))}
        </ChipRow>
      </Card>

      <Button title={`Message ${dad.name}`} onPress={async () => router.push(`/chat/${await openDirectChat(dad.id)}`)} />

      {reporting ? (
        <Card style={{ marginTop: space.lg }}>
          <Label>Why are you reporting {dad.name}?</Label>
          {REASONS.map((r) => (
            <Button
              key={r}
              title={r}
              kind="secondary"
              onPress={() => {
                report(dad.id, r);
                setReporting(false);
                notify('Thanks for telling us', 'Our team will review this report. You can also block him.');
              }}
            />
          ))}
          <Button title="Cancel" kind="danger" onPress={() => setReporting(false)} />
        </Card>
      ) : (
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: space.lg }}>
          <View style={{ flex: 1 }}>
            <Button title="Report" kind="danger" onPress={() => setReporting(true)} />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              title="Block"
              kind="danger"
              onPress={() =>
                confirm(`Block ${dad.name}?`, "He won't see you or be able to message you.", 'Block', () => {
                  block(dad.id);
                  router.back();
                })
              }
            />
          </View>
        </View>
      )}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
