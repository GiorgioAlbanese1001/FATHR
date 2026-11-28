import { Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { useChatTitle } from '../../components/chatTitle';
import { Empty, s } from '../../components/ui';
import { useStore } from '../../data/store';
import { colors, radius, space } from '../../theme';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { chats, sendMessage, dadById, myId: ME_ID } = useStore();
  const title = useChatTitle();
  const [text, setText] = useState('');
  const listRef = useRef<FlatList>(null);
  const chat = chats.find((c) => c.id === id);
  if (!chat) return <Empty text="This chat isn't available." />;
  const group = chat.kind === 'meetup';

  const send = () => {
    const t = text.trim();
    if (!t) return;
    sendMessage(chat.id, t);
    setText('');
  };

  return (
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <Stack.Screen options={{ title: title(chat) }} />
      <FlatList
        ref={listRef}
        data={chat.messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: space.lg, flexGrow: 1 }}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        ListEmptyComponent={<Empty text={group ? 'Say hi to the group.' : 'Break the ice. Ask about his kids or suggest a coffee.'} />}
        renderItem={({ item: m }) => {
          const mine = m.fromId === ME_ID;
          return (
            <View style={{ alignItems: mine ? 'flex-end' : 'flex-start', marginBottom: space.sm }}>
              {group && !mine && <Text style={[s.muted, { fontSize: 12, marginBottom: 2 }]}>{dadById(m.fromId)?.name}</Text>}
              <View
                style={{
                  maxWidth: '80%',
                  backgroundColor: mine ? colors.brand : colors.card,
                  borderColor: colors.line,
                  borderWidth: mine ? 0 : 1,
                  paddingHorizontal: space.md,
                  paddingVertical: space.sm,
                  borderRadius: radius.lg,
                }}
              >
                <Text style={{ color: mine ? '#fff' : colors.ink, fontSize: 16 }}>{m.text}</Text>
              </View>
            </View>
          );
        }}
      />
      <View style={{ flexDirection: 'row', padding: space.md, borderTopWidth: 1, borderColor: colors.line, backgroundColor: colors.card }}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Message"
          placeholderTextColor={colors.muted}
          onSubmitEditing={send}
          returnKeyType="send"
          style={[s.input, { flex: 1, paddingVertical: 10 }]}
        />
        <Pressable onPress={send} style={{ justifyContent: 'center', paddingHorizontal: space.lg }}>
          <Text style={{ color: colors.brand, fontWeight: '700', fontSize: 16 }}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
