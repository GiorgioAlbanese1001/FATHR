import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, s } from '../components/ui';
import { useStore } from '../data/store';
import { colors, space } from '../theme';

export default function Welcome() {
  const { signedIn } = useStore();
  return (
    <SafeAreaView style={[s.screen, { justifyContent: 'space-between', padding: space.xl }]}>
      <View style={{ marginTop: 80 }}>
        <Text style={{ fontSize: 48, fontWeight: '800', color: colors.brand, letterSpacing: 4 }}>FATHR</Text>
        <Text style={{ fontSize: 22, color: colors.ink, marginTop: space.md, lineHeight: 30 }}>
          Find your dad crew in LA.
        </Text>
        <Text style={[s.body, { color: colors.muted, marginTop: space.lg }]}>
          Meet dads nearby with kids the same age, join a Saturday park hang or a night out, and get support from guys who
          get it.
        </Text>
      </View>
      <View>
        <Button title="Get started" onPress={() => router.push(signedIn ? '/onboarding' : '/sign-in')} />
        <Text style={[s.muted, { textAlign: 'center', marginTop: space.lg, fontSize: 12 }]}>
          Beta version. Thanks for helping us test.
        </Text>
      </View>
    </SafeAreaView>
  );
}
