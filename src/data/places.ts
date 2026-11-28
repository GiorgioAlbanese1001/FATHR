// Los Angeles neighborhoods with rough center points, used to show
// "about X miles away" without asking for exact GPS location in the beta.
export const NEIGHBORHOODS: Record<string, { lat: number; lng: number }> = {
  'Silver Lake': { lat: 34.0869, lng: -118.2702 },
  'Echo Park': { lat: 34.0782, lng: -118.2606 },
  'Los Feliz': { lat: 34.1067, lng: -118.2848 },
  'Highland Park': { lat: 34.1115, lng: -118.1924 },
  'Eagle Rock': { lat: 34.1392, lng: -118.2126 },
  Pasadena: { lat: 34.1478, lng: -118.1445 },
  Burbank: { lat: 34.1808, lng: -118.309 },
  'Studio City': { lat: 34.1396, lng: -118.3871 },
  'Sherman Oaks': { lat: 34.1511, lng: -118.4492 },
  Encino: { lat: 34.1592, lng: -118.5012 },
  Hollywood: { lat: 34.0928, lng: -118.3287 },
  'West Hollywood': { lat: 34.09, lng: -118.3617 },
  'Mid-City': { lat: 34.0469, lng: -118.3436 },
  Downtown: { lat: 34.0407, lng: -118.2468 },
  'Santa Monica': { lat: 34.0195, lng: -118.4912 },
  Venice: { lat: 33.985, lng: -118.4695 },
  'Mar Vista': { lat: 34.0028, lng: -118.4306 },
  'Culver City': { lat: 34.0211, lng: -118.3965 },
  Westwood: { lat: 34.0635, lng: -118.4455 },
  Brentwood: { lat: 34.0522, lng: -118.4737 },
  'Playa Vista': { lat: 33.9767, lng: -118.4176 },
  Westchester: { lat: 33.9597, lng: -118.3987 },
  'El Segundo': { lat: 33.9192, lng: -118.4165 },
  'Manhattan Beach': { lat: 33.8847, lng: -118.4109 },
  'Long Beach': { lat: 33.7701, lng: -118.1937 },
  'South Pasadena': { lat: 34.1161, lng: -118.1503 },
  Glendale: { lat: 34.1425, lng: -118.2551 },
  Inglewood: { lat: 33.9617, lng: -118.3531 },
};

export const NEIGHBORHOOD_NAMES = Object.keys(NEIGHBORHOODS).sort();

export function milesBetween(a: string, b: string): number | null {
  const p = NEIGHBORHOODS[a];
  const q = NEIGHBORHOODS[b];
  if (!p || !q) return null;
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(q.lat - p.lat);
  const dLng = toRad(q.lng - p.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(p.lat)) * Math.cos(toRad(q.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const INTERESTS = [
  'Hiking',
  'Coffee',
  'Beach',
  'Basketball',
  'Soccer',
  'Golf',
  'Running',
  'Cycling',
  'BBQ',
  'Craft beer',
  'Gaming',
  'Poker',
  'Movies',
  'Music',
  'Cooking',
  'Surfing',
  'Fishing',
  'Camping',
  'Dodgers',
  'Lakers',
];

export const LOOKING_FOR = [
  'Weekend playdates',
  'A dads night out',
  'Workout buddy',
  'Someone to talk to',
  'Advice from experienced dads',
  'A regular dads group',
];

export const KID_STAGES = ['Expecting', '0-1', '1-3', '3-5', '5-10', '10+'] as const;
export type KidStage = (typeof KID_STAGES)[number];
