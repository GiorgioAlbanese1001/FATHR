import type { KidStage } from './places';

export type Dad = {
  id: string;
  name: string;
  neighborhood: string;
  kids: KidStage[];
  interests: string[];
  lookingFor: string[];
  bio: string;
  photos: string[];
  sample?: boolean;
};

export type Meetup = {
  id: string;
  title: string;
  description: string;
  place: string;
  neighborhood: string;
  when: string; // ISO date
  hostId: string;
  attendeeIds: string[];
  kidFriendly: boolean;
};

export type Message = { id: string; fromId: string; text: string; at: string };

export type Chat = {
  id: string;
  kind: 'direct' | 'meetup';
  memberIds: string[];
  meetupId?: string;
  messages: Message[];
};

export type Report = { dadId: string; reason: string; at: string };
