import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Avatar, Card, Chip, ChipRow, Empty, SampleTag, s } from '../../components/ui';
import { KID_STAGES, KidStage, milesBetween } from '../../data/places';
import { useStore } from '../../data/store';
import { space } from '../../theme';

export default function DadsNearby() {
  const { me, dads, blockedIds } = useStore();
  const [stage, setStage] = useState<KidStage | null>(null);
  const [sameAge, setSameAge] = useState(false);

  const list = useMemo(() => {
    return dads
      .filter((d) => !blockedIds.includes(d.id))
      .filter((d) => (stage ? d.kids.includes(stage) : true))
      .filter((d) => (sameAge && me ? d.kids.some((k) => me.kids.includes(k)) : true))
      .map((d) => ({ dad: d, miles: me ? milesBetween(me.neighborhood, d.neighborhood) : null }))
      .sort((a, b) => (a.miles ?? 999) - (b.miles ?? 999));
  }, [dads, blockedIds, stage, sameAge, me]);

  return (
    <FlatList
      style={s.screen}
      contentContainerStyle={s.pad}
      data={list}
      keyExtractor={(x) => x.dad.id}
      ListHeaderComponent={
        <View style={{ marginBottom: space.md }}>
          <ChipRow>
            <Chip label="Kids same age as mine" selected={sameAge} onPress={() => setSameAge(!sameAge)} />
            {KID_STAGES.map((k) => (
              <Chip key={k} label={k === 'Expecting' ? 'Expecting' : `${k} yrs`} selected={stage === k} onPress={() => setStage(stage === k ? null : k)} />
            ))}
          </ChipRow>
        </View>
      }
      ListEmptyComponent={<Empty text="No dads match those filters yet. Try clearing a filter." />}
      renderItem={({ item: { dad, miles } }) => (
        <Pressable onPress={() => router.push(`/dad/${dad.id}`)}>
          <Card style={{ flexDirection: 'row' }}>
            <Avatar name={dad.name} photo={dad.photos?.[0]} />
            <View style={{ flex: 1, marginLeft: space.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={s.h2}>{dad.name}</Text>
                {dad.sample && <SampleTag />}
              </View>
              <Text style={s.muted}>
                {dad.neighborhood}
                {miles != null ? ` · ${miles < 1 ? 'under 1' : Math.round(miles)} mi` : ''} · kids{' '}
                {dad.kids.map((k) => (k === 'Expecting' ? 'expecting' : k)).join(', ')}
              </Text>
              <Text style={[s.body, { marginTop: 6 }]} numberOfLines={2}>
                {dad.bio}
              </Text>
            </View>
          </Card>
        </Pressable>
      )}
    />
  );
}
