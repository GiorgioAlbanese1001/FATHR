import { router } from 'expo-router';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Avatar, Card, Empty, s } from '../../components/ui';
import { useStore } from '../../data/store';
import { useChatTitle } from '../../components/chatTitle';
import { space } from '../../theme';

export default function Chats() {
  const { chats, blockedIds, myId: ME_ID, dadById } = useStore();
  const title = useChatTitle();
  const mine = chats
    .filter((c) => c.memberIds.includes(ME_ID))
    .filter((c) => !(c.kind === 'direct' && c.memberIds.some((i) => blockedIds.includes(i))))
    .sort((a, b) => (b.messages.at(-1)?.at ?? '').localeCompare(a.messages.at(-1)?.at ?? ''));

  return (
    <FlatList
      style={s.screen}
      contentContainerStyle={s.pad}
      data={mine}
      keyExtractor={(c) => c.id}
      ListEmptyComponent={
        <Empty text="No chats yet. Message a dad from his profile, or join a meetup to get its group chat." />
      }
      renderItem={({ item: c }) => {
        const last = c.messages.at(-1);
        const name = title(c);
        const other = c.kind === 'direct' ? dadById(c.memberIds.find((i) => i !== ME_ID) ?? '') : undefined;
        return (
          <Pressable onPress={() => router.push(`/chat/${c.id}`)}>
            <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Avatar name={name} photo={other?.photos?.[0]} size={40} />
              <View style={{ flex: 1, marginLeft: space.md }}>
                <Text style={s.h2} numberOfLines={1}>
                  {name}
                </Text>
                <Text style={s.muted} numberOfLines={1}>
                  {c.kind === 'meetup' ? 'Group · ' : ''}
                  {last ? last.text : 'Say hi'}
                </Text>
              </View>
            </Card>
          </Pressable>
        );
      }}
    />
  );
}
