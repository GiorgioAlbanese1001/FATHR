import type { Chat, Dad, Meetup } from './types';

// Sample dads and meetups so the beta has something to tap through
// before real people sign up. They are marked as samples in the app.
export const SEED_DADS: Dad[] = [
  {
    id: 'd1',
    name: 'Marcus',
    neighborhood: 'Silver Lake',
    kids: ['0-1'],
    interests: ['Coffee', 'Hiking', 'Music'],
    lookingFor: ['Weekend playdates', 'Someone to talk to'],
    bio: 'First-time dad to a 4 month old. Running on cold brew. Would love a stroller walk crew.',
    photos: [],
    sample: true,
  },
  {
    id: 'd2',
    name: 'Danny',
    neighborhood: 'Highland Park',
    kids: ['1-3', '3-5'],
    interests: ['BBQ', 'Dodgers', 'Craft beer'],
    lookingFor: ['A dads night out', 'A regular dads group'],
    bio: 'Two kids under 5. I make a mean brisket. Looking for dads to catch a game with.',
    photos: [],
    sample: true,
  },
  {
    id: 'd3',
    name: 'Kenji',
    neighborhood: 'Culver City',
    kids: ['Expecting'],
    interests: ['Running', 'Cooking', 'Gaming'],
    lookingFor: ['Advice from experienced dads', 'Workout buddy'],
    bio: 'Baby girl due in March. Equal parts excited and terrified. Tell me what to buy.',
    photos: [],
    sample: true,
  },
  {
    id: 'd4',
    name: 'Andre',
    neighborhood: 'Santa Monica',
    kids: ['3-5', '5-10'],
    interests: ['Surfing', 'Beach', 'Basketball'],
    lookingFor: ['Weekend playdates', 'Workout buddy'],
    bio: 'Dad of two, beach every Saturday morning. Kids welcome, coffee required.',
    photos: [],
    sample: true,
  },
  {
    id: 'd5',
    name: 'Luis',
    neighborhood: 'Pasadena',
    kids: ['1-3'],
    interests: ['Cycling', 'Soccer', 'Movies'],
    lookingFor: ['A regular dads group', 'Someone to talk to'],
    bio: 'Stay-at-home dad. Most of my friends drifted after the baby. Trying to fix that.',
    photos: [],
    sample: true,
  },
  {
    id: 'd6',
    name: 'Ben',
    neighborhood: 'Sherman Oaks',
    kids: ['0-1', '5-10'],
    interests: ['Golf', 'Poker', 'Lakers'],
    lookingFor: ['A dads night out'],
    bio: 'Just had our second. Monthly poker night needs new players.',
    photos: [],
    sample: true,
  },
  {
    id: 'd7',
    name: 'Sam',
    neighborhood: 'Mar Vista',
    kids: ['0-1'],
    interests: ['Camping', 'Fishing', 'Coffee'],
    lookingFor: ['Advice from experienced dads', 'Weekend playdates'],
    bio: 'New dad, new to LA. Moved from Denver. Know nobody, want to know everybody.',
    photos: [],
    sample: true,
  },
];

function daysFromNow(days: number, hour: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

export function seedMeetups(): Meetup[] {
  return [
    {
      id: 'm1',
      title: 'Stroller walk + coffee',
      description: 'Loop around the reservoir, then coffee. Babies and carriers welcome.',
      place: 'Silver Lake Reservoir meadow',
      neighborhood: 'Silver Lake',
      when: daysFromNow(1, 9),
      hostId: 'd1',
      attendeeIds: ['d1', 'd7'],
      kidFriendly: true,
    },
    {
      id: 'm2',
      title: 'Dads night: Dodgers game',
      description: 'Grabbing a block of seats in the pavilion. Kids stay home tonight.',
      place: 'Dodger Stadium',
      neighborhood: 'Echo Park',
      when: daysFromNow(4, 19),
      hostId: 'd2',
      attendeeIds: ['d2', 'd6'],
      kidFriendly: false,
    },
    {
      id: 'm3',
      title: 'Saturday beach morning',
      description: 'Sandcastles for them, coffee for us. Look for the orange umbrella.',
      place: 'Tower 26, Santa Monica Beach',
      neighborhood: 'Santa Monica',
      when: daysFromNow(6, 8),
      hostId: 'd4',
      attendeeIds: ['d4'],
      kidFriendly: true,
    },
  ];
}

export function seedChats(): Chat[] {
  return [
    {
      id: 'c-m1',
      kind: 'meetup',
      meetupId: 'm1',
      memberIds: ['d1', 'd7'],
      messages: [
        { id: 'x1', fromId: 'd1', text: 'I will be by the dog park entrance.', at: new Date().toISOString() },
        { id: 'x2', fromId: 'd7', text: 'Perfect, bringing the little guy in the carrier.', at: new Date().toISOString() },
      ],
    },
    {
      id: 'c-m2',
      kind: 'meetup',
      meetupId: 'm2',
      memberIds: ['d2', 'd6'],
      messages: [{ id: 'x3', fromId: 'd2', text: 'Who wants to tailgate first?', at: new Date().toISOString() }],
    },
    { id: 'c-m3', kind: 'meetup', meetupId: 'm3', memberIds: ['d4'], messages: [] },
  ];
}
