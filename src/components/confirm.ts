import { Alert, Platform } from 'react-native';

// Yes/no prompt that works on iPhone and in the web preview.
export function confirm(title: string, message: string, yesLabel: string, onYes: () => void, destructive = true) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onYes();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: yesLabel, style: destructive ? 'destructive' : 'default', onPress: onYes },
  ]);
}

export function notify(title: string, message: string) {
  if (Platform.OS === 'web') {
    console.log(`${title}: ${message}`);
    return;
  }
  Alert.alert(title, message);
}

export function formatWhen(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}
