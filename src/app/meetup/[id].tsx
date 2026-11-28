import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { formatWhen } from '../../components/confirm';
import { Avatar, Button, Card, Empty, Label, s } from '../../components/ui';
import { useStore } from '../../data/store';
import { colors, space } from '../../theme';

export default function MeetupDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { meetups, chats, dadById, toggleJoin, myId: ME_ID } = useStore();
  const m = meetups.find((x) => x.id === id);
  if (!m) return <Empty text="This meetup isn't available anymore." />;
  const going = m.attendeeIds.includes(ME_ID);
  const isHost = m.hostId === ME_ID;
  const chat = chats.find((c) => c.meetupId === m.id);

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Card>
        <Text style={{ color: colors.accent, fontWeight: '700' }}>{formatWhen(m.when).toUpperCase()}</Text>
        <Text style={[s.h1, { marginTop: 4 }]}>{m.title}</Text>
        <Text style={[s.muted, { marginTop: 4 }]}>
          {m.place} · {m.neighborhood}
        </Text>
        <Text style={[s.muted, { marginTop: 4 }]}>{m.kidFriendly ? 'Kids welcome' : 'Dads only'}</Text>
        {!!m.description && <Text style={[s.body, { marginTop: space.md }]}>{m.description}</Text>}
      </Card>

      <Card>
        <Label>{m.attendeeIds.length} going</Label>
        {m.attendeeIds.map((aid) => {
          const d = dadById(aid);
          if (!d) return null;
          return (
            <Pressable
              key={aid}
              disabled={aid === ME_ID}
              onPress={() => router.push(`/dad/${aid}`)}
              style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6 }}
            >
              <Avatar name={d.name} photo={d.photos?.[0]} size={32} />
              <Text style={[s.body, { marginLeft: space.md }]}>
                {aid === ME_ID ? 'You' : d.name}
                {aid === m.hostId ? ' (host)' : ''}
              </Text>
            </Pressable>
          );
        })}
      </Card>

      {!isHost && <Button title={going ? "I can't make it" : "I'm in"} kind={going ? 'secondary' : 'primary'} onPress={() => toggleJoin(m.id)} />}
      {going && chat && <Button title="Open group chat" kind="secondary" onPress={() => router.push(`/chat/${chat.id}`)} />}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
