import { useStore } from '../data/store';
import type { Chat } from '../data/types';

export function useChatTitle() {
  const { dadById, meetups, myId: ME_ID } = useStore();
  return (c: Chat) => {
    if (c.kind === 'meetup') return meetups.find((m) => m.id === c.meetupId)?.title ?? 'Meetup chat';
    const other = c.memberIds.find((i) => i !== ME_ID);
    return (other && dadById(other)?.name) || 'Chat';
  };
}
