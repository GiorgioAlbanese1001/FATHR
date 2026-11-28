import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Pressable, Text, View } from 'react-native';
import { colors, radius, space } from '../theme';
import { s } from './ui';

export const MAX_PHOTOS = 6;
export const SUGGESTED_PHOTOS = 3;

// A grid of photo slots. The first photo is the main profile picture.
export function PhotoPicker({ photos, onChange }: { photos: string[]; onChange: (p: string[]) => void }) {
  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: MAX_PHOTOS - photos.length,
      quality: 0.7,
    });
    if (!res.canceled) onChange([...photos, ...res.assets.map((a) => a.uri)].slice(0, MAX_PHOTOS));
  };

  const slots = Array.from({ length: MAX_PHOTOS }, (_, i) => photos[i]);
  return (
    <View style={{ marginBottom: space.lg }}>
      <Text style={s.label}>Photos</Text>
      <Text style={[s.muted, { marginBottom: space.sm }]}>
        Add at least {SUGGESTED_PHOTOS}. Dads with photos get way more replies. The first one is your main picture.
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
        {slots.map((uri, i) => (
          <View key={i} style={{ width: '33.33%', aspectRatio: 0.8, padding: 4 }}>
            {uri ? (
              <View style={{ flex: 1 }}>
                <Image source={{ uri }} style={{ flex: 1, borderRadius: radius.sm }} contentFit="cover" />
                <Pressable
                  accessibilityLabel="Remove photo"
                  onPress={() => onChange(photos.filter((_, j) => j !== i))}
                  style={{ position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 12, padding: 2 }}
                >
                  <Ionicons name="close" size={18} color="#fff" />
                </Pressable>
                {i === 0 && (
                  <View style={{ position: 'absolute', bottom: 4, left: 4, backgroundColor: colors.brand, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>MAIN</Text>
                  </View>
                )}
              </View>
            ) : (
              <Pressable
                onPress={pick}
                disabled={i !== photos.length}
                style={{
                  flex: 1,
                  borderRadius: radius.sm,
                  borderWidth: 1.5,
                  borderStyle: 'dashed',
                  borderColor: i === photos.length ? colors.brand : colors.line,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: colors.card,
                }}
              >
                {i === photos.length && <Ionicons name="add" size={28} color={colors.brand} />}
              </Pressable>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}
