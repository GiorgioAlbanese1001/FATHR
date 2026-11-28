import { createContext } from 'react';
import type { Chat, Dad, Meetup } from './types';

// The one interface every screen uses. Two versions exist:
// - local: saves on the phone with sample dads (for demos / no database yet)
// - supabase: the real online database, with email sign-in
export type Store = {
  mode: 'local' | 'supabase';
  ready: boolean;
  signedIn: boolean;
  myId: string;
  me: Dad | null;
  dads: Dad[];
  meetups: Meetup[];
  chats: Chat[];
  blockedIds: string[];
  dadById: (id: string) => Dad | undefined;
  sendCode: (email: string) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  saveProfile: (p: Omit<Dad, 'id'>) => Promise<void>;
  deleteAccount: () => Promise<void>;
  createMeetup: (m: Omit<Meetup, 'id' | 'hostId' | 'attendeeIds'>) => Promise<string>;
  toggleJoin: (meetupId: string) => Promise<void>;
  openDirectChat: (dadId: string) => Promise<string>;
  sendMessage: (chatId: string, text: string) => Promise<void>;
  block: (dadId: string) => Promise<void>;
  unblock: (dadId: string) => Promise<void>;
  report: (dadId: string, reason: string) => Promise<void>;
};

export const StoreCtx = createContext<Store | null>(null);
