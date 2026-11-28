import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider, useStore } from '../data/store';
import { colors } from '../theme';

function RootStack() {
  const { ready, me, signedIn, mode } = useStore();
  if (!ready) return null;
  const signedUp = signedIn && !!me;
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.brand,
        headerTitleStyle: { color: colors.ink },
        contentStyle: { backgroundColor: colors.bg },
        headerBackTitle: 'Back',
      }}
    >
      <Stack.Protected guard={!me && (mode === 'local' || !signedIn)}>
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" options={{ title: 'Sign in' }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !me}>
        <Stack.Screen name="onboarding" options={{ title: 'Create your profile', headerBackVisible: mode === 'local' }} />
      </Stack.Protected>
      <Stack.Protected guard={signedUp}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="dad/[id]" options={{ title: '' }} />
        <Stack.Screen name="meetup/[id]" options={{ title: 'Meetup' }} />
        <Stack.Screen name="meetup/new" options={{ title: 'New meetup', presentation: 'modal' }} />
        <Stack.Screen name="chat/[id]" options={{ title: 'Chat' }} />
        <Stack.Screen name="edit-profile" options={{ title: 'Edit profile' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <RootStack />
    </StoreProvider>
  );
}
