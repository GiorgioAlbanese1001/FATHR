import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED_DADS, seedChats, seedMeetups } from './seed';
import type { Chat, Dad, Meetup, Report } from './types';

// Beta data store. Everything is saved on the phone for now.
// When the online database (Supabase) is connected, these same
// functions will read and write there instead, so screens don't change.

type State = {
  me: Dad | null;
  dads: Dad[];
  meetups: Meetup[];
  chats: Chat[];
  blockedIds: string[];
  reports: Report[];
};

type Store = State & {
  ready: boolean;
  saveProfile: (p: Omit<Dad, 'id'>) => void;
  deleteAccount: () => Promise<void>;
  createMeetup: (m: Omit<Meetup, 'id' | 'hostId' | 'attendeeIds'>) => string;
  toggleJoin: (meetupId: string) => void;
  openDirectChat: (dadId: string) => string;
  sendMessage: (chatId: string, text: string) => void;
  block: (dadId: string) => void;
  unblock: (dadId: string) => void;
  report: (dadId: string, reason: string) => void;
  dadById: (id: string) => Dad | undefined;
};

const KEY = 'fathr-beta-state-v1';
const ME_ID = 'me';
const uid = () => Math.random().toString(36).slice(2, 10);

const fresh = (): State => ({
  me: null,
  dads: SEED_DADS,
  meetups: seedMeetups(),
  chats: seedChats(),
  blockedIds: [],
  reports: [],
});

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(fresh);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState(JSON.parse(raw));
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  const update = useCallback((fn: (s: State) => State) => setState(fn), []);

  const dadById = useCallback(
    (id: string) => (id === ME_ID ? state.me ?? undefined : state.dads.find((d) => d.id === id)),
    [state.me, state.dads],
  );

  const store = useMemo<Store>(
    () => ({
      ...state,
      ready,
      dadById,
      saveProfile: (p) => update((s) => ({ ...s, me: { ...p, id: ME_ID } })),
      deleteAccount: async () => {
        await AsyncStorage.removeItem(KEY).catch(() => {});
        setState(fresh());
      },
      createMeetup: (m) => {
        const id = uid();
        update((s) => ({
          ...s,
          meetups: [...s.meetups, { ...m, id, hostId: ME_ID, attendeeIds: [ME_ID] }],
          chats: [...s.chats, { id: `c-${id}`, kind: 'meetup', meetupId: id, memberIds: [ME_ID], messages: [] }],
        }));
        return id;
      },
      toggleJoin: (meetupId) =>
        update((s) => {
          const going = s.meetups.find((m) => m.id === meetupId)?.attendeeIds.includes(ME_ID);
          const flip = (ids: string[]) => (going ? ids.filter((i) => i !== ME_ID) : [...ids, ME_ID]);
          return {
            ...s,
            meetups: s.meetups.map((m) => (m.id === meetupId ? { ...m, attendeeIds: flip(m.attendeeIds) } : m)),
            chats: s.chats.map((c) => (c.meetupId === meetupId ? { ...c, memberIds: flip(c.memberIds) } : c)),
          };
        }),
      openDirectChat: (dadId) => {
        const existing = state.chats.find(
          (c) => c.kind === 'direct' && c.memberIds.includes(dadId) && c.memberIds.includes(ME_ID),
        );
        if (existing) return existing.id;
        const id = `c-${uid()}`;
        update((s) => ({ ...s, chats: [...s.chats, { id, kind: 'direct', memberIds: [ME_ID, dadId], messages: [] }] }));
        return id;
      },
      sendMessage: (chatId, text) =>
        update((s) => ({
          ...s,
          chats: s.chats.map((c) =>
            c.id === chatId
              ? { ...c, messages: [...c.messages, { id: uid(), fromId: ME_ID, text, at: new Date().toISOString() }] }
              : c,
          ),
        })),
      block: (dadId) => update((s) => ({ ...s, blockedIds: [...new Set([...s.blockedIds, dadId])] })),
      unblock: (dadId) => update((s) => ({ ...s, blockedIds: s.blockedIds.filter((i) => i !== dadId) })),
      report: (dadId, reason) =>
        update((s) => ({ ...s, reports: [...s.reports, { dadId, reason, at: new Date().toISOString() }] })),
    }),
    [state, ready, dadById, update],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}

export { ME_ID };
