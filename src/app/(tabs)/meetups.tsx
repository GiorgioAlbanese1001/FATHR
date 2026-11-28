import { router } from 'expo-router';
import { FlatList, Pressable, Text, View } from 'react-native';
import { formatWhen } from '../../components/confirm';
import { Button, Card, Empty, s } from '../../components/ui';
import { milesBetween } from '../../data/places';
import { useStore } from '../../data/store';
import { colors, space } from '../../theme';

export default function Meetups() {
  const { meetups, me, blockedIds, dadById, myId: ME_ID } = useStore();
  const upcoming = meetups
    .filter((m) => new Date(m.when).getTime() > Date.now() - 3 * 3600 * 1000)
    .filter((m) => !blockedIds.includes(m.hostId))
    .sort((a, b) => a.when.localeCompare(b.when));

  return (
    <FlatList
      style={s.screen}
      contentContainerStyle={s.pad}
      data={upcoming}
      keyExtractor={(m) => m.id}
      ListHeaderComponent={
        <View style={{ marginBottom: space.lg }}>
          <Button title="+ Start a meetup" onPress={() => router.push('/meetup/new')} />
        </View>
      }
      ListEmptyComponent={<Empty text="No meetups coming up. Start one, even a coffee counts." />}
      renderItem={({ item: m }) => {
        const going = m.attendeeIds.includes(ME_ID);
        const miles = me ? milesBetween(me.neighborhood, m.neighborhood) : null;
        return (
          <Pressable onPress={() => router.push(`/meetup/${m.id}`)}>
            <Card>
              <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 13 }}>{formatWhen(m.when).toUpperCase()}</Text>
              <Text style={[s.h2, { marginTop: 4 }]}>{m.title}</Text>
              <Text style={s.muted}>
                {m.place} · {m.neighborhood}
                {miles != null ? ` · ${Math.max(1, Math.round(miles))} mi` : ''}
              </Text>
              <Text style={[s.muted, { marginTop: 6 }]}>
                {m.kidFriendly ? 'Kids welcome' : 'Dads only'} · {m.attendeeIds.length} going · hosted by{' '}
                {m.hostId === ME_ID ? 'you' : dadById(m.hostId)?.name ?? 'a dad'}
                {going && m.hostId !== ME_ID ? ' · you’re going' : ''}
              </Text>
            </Card>
          </Pressable>
        );
      }}
    />
  );
}
