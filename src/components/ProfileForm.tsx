import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { INTERESTS, KID_STAGES, KidStage, LOOKING_FOR, NEIGHBORHOOD_NAMES } from '../data/places';
import type { Dad } from '../data/types';
import { space } from '../theme';
import { PhotoPicker } from './PhotoPicker';
import { Button, Chip, ChipRow, Field, Label, s } from './ui';

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function ProfileForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Dad | null;
  submitLabel: string;
  onSubmit: (p: Omit<Dad, 'id'>) => void | Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [neighborhood, setNeighborhood] = useState(initial?.neighborhood ?? '');
  const [kids, setKids] = useState<KidStage[]>(initial?.kids ?? []);
  const [interests, setInterests] = useState<string[]>(initial?.interests ?? []);
  const [lookingFor, setLookingFor] = useState<string[]>(initial?.lookingFor ?? []);
  const [bio, setBio] = useState(initial?.bio ?? '');
  const [photos, setPhotos] = useState<string[]>(initial?.photos ?? []);
  const [saving, setSaving] = useState(false);

  const ok = name.trim().length > 0 && neighborhood && kids.length > 0;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <PhotoPicker photos={photos} onChange={setPhotos} />
      <Field label="First name" value={name} onChangeText={setName} placeholder="e.g. Mike" autoCapitalize="words" />

      <Label>Your neighborhood</Label>
      <ChipRow>
        {NEIGHBORHOOD_NAMES.map((n) => (
          <Chip key={n} label={n} selected={neighborhood === n} onPress={() => setNeighborhood(n)} />
        ))}
      </ChipRow>

      <View style={{ height: space.lg }} />
      <Label>Kids' ages (pick all that apply)</Label>
      <ChipRow>
        {KID_STAGES.map((k) => (
          <Chip key={k} label={k === 'Expecting' ? 'Expecting' : `${k} yrs`} selected={kids.includes(k)} onPress={() => setKids(toggle(kids, k))} />
        ))}
      </ChipRow>

      <View style={{ height: space.lg }} />
      <Label>What you're looking for</Label>
      <ChipRow>
        {LOOKING_FOR.map((l) => (
          <Chip key={l} label={l} selected={lookingFor.includes(l)} onPress={() => setLookingFor(toggle(lookingFor, l))} />
        ))}
      </ChipRow>

      <View style={{ height: space.lg }} />
      <Label>Interests</Label>
      <ChipRow>
        {INTERESTS.map((i) => (
          <Chip key={i} label={i} selected={interests.includes(i)} onPress={() => setInterests(toggle(interests, i))} />
        ))}
      </ChipRow>

      <View style={{ height: space.lg }} />
      <Field
        label="A little about you"
        value={bio}
        onChangeText={setBio}
        placeholder="New dad to a 3 month old, love hiking, need more adult conversation..."
        multiline
      />

      {!ok && <Text style={[s.muted, { marginBottom: space.sm }]}>Add your name, neighborhood and kids' ages to continue.</Text>}
      <Button
        title={saving ? 'Saving...' : submitLabel}
        disabled={!ok || saving}
        onPress={async () => {
          setSaving(true);
          try {
            await onSubmit({ name: name.trim(), neighborhood, kids, interests, lookingFor, bio: bio.trim(), photos });
          } finally {
            setSaving(false);
          }
        }}
      />
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
