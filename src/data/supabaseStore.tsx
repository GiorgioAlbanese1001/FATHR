import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type Session } from '@supabase/supabase-js';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, Platform } from 'react-native';
import type { KidStage } from './places';
import { StoreCtx, type Store } from './storeTypes';
import type { Chat, Dad, Meetup } from './types';

// These two values are safe to ship inside the app: Supabase's
// row level security rules (supabase/schema.sql) decide who can see what.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const hasSupabase = !!url && !!anonKey;

const supabase = hasSupabase
  ? createClient(url!, anonKey!, {
      auth: {
        storage: Platform.OS === 'web' ? undefined : AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

type ProfileRow = {
  id: string;
  name: string;
  neighborhood: string;
  kids: string[];
  interests: string[];
  looking_for: string[];
  bio: string;
  photos: string[] | null;
};

const toDad = (r: ProfileRow): Dad => ({
  id: r.id,
  name: r.name,
  neighborhood: r.neighborhood,
  kids: r.kids as KidStage[],
  interests: r.interests,
  lookingFor: r.looking_for,
  bio: r.bio,
  photos: r.photos ?? [],
});

function must<T>(res: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (res.error) throw new Error(res.error.message);
  return (res.data ?? []) as NonNullable<T>;
}

// Uploads any new photos from the phone and returns their web addresses.
async function uploadPhotos(userId: string, photos: string[]) {
  const sb = supabase!;
  return Promise.all(
    photos.map(async (uri) => {
      if (uri.startsWith('http')) return uri;
      const body = await (await fetch(uri)).arrayBuffer();
      const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      must(await sb.storage.from('photos').upload(path, body, { contentType: 'image/jpeg' }));
      return sb.storage.from('photos').getPublicUrl(path).data.publicUrl;
    }),
  );
}

export function SupabaseStoreProvider({ children }: { children: React.ReactNode }) {
  const sb = supabase!;
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [dads, setDads] = useState<Dad[]>([]);
  const [meetups, setMeetups] = useState<Meetup[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const myId = session?.user.id ?? '';

  const refresh = useCallback(async () => {
    if (!myId) return;
    const [profiles, ms, att, cs, members, msgs, blocks] = await Promise.all([
      sb.from('profiles').select('*'),
      sb.from('meetups').select('*').gte('starts_at', new Date(Date.now() - 3 * 3600e3).toISOString()),
      sb.from('meetup_attendees').select('*'),
      sb.from('chats').select('*'),
      sb.from('chat_members').select('*'),
      sb.from('messages').select('*').order('created_at'),
      sb.from('blocks').select('blocked_id'),
    ]);
    setDads((must(profiles) as ProfileRow[]).map(toDad));
    const attendees = must(att);
    setMeetups(
      must(ms).map((m) => ({
        id: m.id,
        title: m.title,
        description: m.description,
        place: m.place,
        neighborhood: m.neighborhood,
        when: m.starts_at,
        hostId: m.host_id,
        kidFriendly: m.kid_friendly,
        attendeeIds: attendees.filter((a) => a.meetup_id === m.id).map((a) => a.dad_id),
      })),
    );
    const mem = must(members);
    const allMsgs = must(msgs);
    setChats(
      must(cs).map((c) => ({
        id: c.id,
        kind: c.kind,
        meetupId: c.meetup_id ?? undefined,
        memberIds: mem.filter((x) => x.chat_id === c.id).map((x) => x.dad_id),
        messages: allMsgs
          .filter((x) => x.chat_id === c.id)
          .map((x) => ({ id: x.id, fromId: x.from_id, text: x.text, at: x.created_at })),
      })),
    );
    setBlockedIds(must(blocks).map((b) => b.blocked_id));
  }, [sb, myId]);

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setReady(true);
    });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!myId) return;
    refresh()
      .catch((e) => console.warn('Load failed', e))
      .finally(() => setReady(true));
    // Live updates: new messages, and a refresh whenever the app comes back to the front.
    const channel = sb
      .channel('messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => refresh().catch(() => {}))
      .subscribe();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && refresh().catch(() => {}));
    return () => {
      sb.removeChannel(channel);
      sub.remove();
    };
  }, [sb, myId, refresh]);

  const dadById = useCallback((id: string) => dads.find((d) => d.id === id), [dads]);
  const me = dads.find((d) => d.id === myId) ?? null;

  const store = useMemo<Store>(
    () => ({
      mode: 'supabase',
      ready,
      signedIn: !!session,
      myId,
      me,
      dads: dads.filter((d) => d.id !== myId),
      meetups,
      chats,
      blockedIds,
      dadById,
      refresh,
      sendCode: async (email) => {
        must(await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } }));
      },
      verifyCode: async (email, token) => {
        must(await sb.auth.verifyOtp({ email, token, type: 'email' }));
      },
      signOut: async () => {
        await sb.auth.signOut();
      },
      saveProfile: async (p) => {
        must(
          await sb.from('profiles').upsert({
            id: myId,
            name: p.name,
            neighborhood: p.neighborhood,
            kids: p.kids,
            interests: p.interests,
            looking_for: p.lookingFor,
            bio: p.bio,
            photos: await uploadPhotos(myId, p.photos),
          }),
        );
        await refresh();
      },
      deleteAccount: async () => {
        must(await sb.rpc('delete_my_account'));
        await sb.auth.signOut();
      },
      createMeetup: async (m) => {
        const row = must(
          await sb
            .from('meetups')
            .insert({
              host_id: myId,
              title: m.title,
              description: m.description,
              place: m.place,
              neighborhood: m.neighborhood,
              starts_at: m.when,
              kid_friendly: m.kidFriendly,
            })
            .select('id')
            .single(),
        );
        await refresh();
        return row.id as string;
      },
      toggleJoin: async (meetupId) => {
        const going = meetups.find((m) => m.id === meetupId)?.attendeeIds.includes(myId);
        if (going) must(await sb.from('meetup_attendees').delete().match({ meetup_id: meetupId, dad_id: myId }));
        else must(await sb.from('meetup_attendees').insert({ meetup_id: meetupId, dad_id: myId }));
        await refresh();
      },
      openDirectChat: async (dadId) => {
        const id = must(await sb.rpc('open_direct_chat', { other: dadId })) as string;
        await refresh();
        return id;
      },
      sendMessage: async (chatId, text) => {
        must(await sb.from('messages').insert({ chat_id: chatId, from_id: myId, text }));
        await refresh();
      },
      block: async (dadId) => {
        must(await sb.from('blocks').upsert({ blocker_id: myId, blocked_id: dadId }));
        await refresh();
      },
      unblock: async (dadId) => {
        must(await sb.from('blocks').delete().match({ blocker_id: myId, blocked_id: dadId }));
        await refresh();
      },
      report: async (dadId, reason) => {
        must(await sb.from('reports').insert({ reporter_id: myId, reported_id: dadId, reason }));
      },
    }),
    [ready, session, myId, me, dads, meetups, chats, blockedIds, dadById, refresh, sb],
  );

  return <StoreCtx.Provider value={store}>{children}</StoreCtx.Provider>;
}
