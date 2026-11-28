import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button, Chip, ChipRow, Field, Label, s } from '../../components/ui';
import { NEIGHBORHOOD_NAMES } from '../../data/places';
import { useStore } from '../../data/store';
import { space } from '../../theme';

const DAYS = Array.from({ length: 14 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i);
  const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return { label, date: d };
});
const TIMES = [7, 8, 9, 10, 11, 12, 14, 16, 17, 18, 19, 20];
const hourLabel = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;

export default function NewMeetup() {
  const { me, createMeetup } = useStore();
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [description, setDescription] = useState('');
  const [neighborhood, setNeighborhood] = useState(me?.neighborhood ?? '');
  const [day, setDay] = useState(0);
  const [hour, setHour] = useState<number | null>(null);
  const [kidFriendly, setKidFriendly] = useState(true);

  const ok = title.trim() && place.trim() && neighborhood && hour !== null;

  const save = async () => {
    const d = new Date(DAYS[day].date);
    d.setHours(hour!, 0, 0, 0);
    const id = await createMeetup({ title: title.trim(), place: place.trim(), description: description.trim(), neighborhood, when: d.toISOString(), kidFriendly });
    router.replace(`/meetup/${id}`);
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <Field label="What's the plan?" value={title} onChangeText={setTitle} placeholder="Park hang, coffee, poker night..." />
      <Field label="Where exactly?" value={place} onChangeText={setPlace} placeholder="e.g. Griffith Park merry-go-round" />

      <Label>Who's it for?</Label>
      <ChipRow>
        <Chip label="Bring the kids" selected={kidFriendly} onPress={() => setKidFriendly(true)} />
        <Chip label="Dads only" selected={!kidFriendly} onPress={() => setKidFriendly(false)} />
      </ChipRow>

      <View style={{ height: space.lg }} />
      <Label>Day</Label>
      <ChipRow>
        {DAYS.map((d, i) => (
          <Chip key={i} label={d.label} selected={day === i} onPress={() => setDay(i)} />
        ))}
      </ChipRow>

      <View style={{ height: space.lg }} />
      <Label>Time</Label>
      <ChipRow>
        {TIMES.map((h) => (
          <Chip key={h} label={hourLabel(h)} selected={hour === h} onPress={() => setHour(h)} />
        ))}
      </ChipRow>

      <View style={{ height: space.lg }} />
      <Label>Neighborhood</Label>
      <ChipRow>
        {NEIGHBORHOOD_NAMES.map((n) => (
          <Chip key={n} label={n} selected={neighborhood === n} onPress={() => setNeighborhood(n)} />
        ))}
      </ChipRow>

      <View style={{ height: space.lg }} />
      <Field label="Details (optional)" value={description} onChangeText={setDescription} placeholder="What to bring, how to find you..." multiline />

      <Button title="Post meetup" disabled={!ok} onPress={save} />
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
