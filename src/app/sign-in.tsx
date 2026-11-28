import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Field, s } from '../components/ui';
import { useStore } from '../data/store';
import { space } from '../theme';

// Sign in with a 6-digit code sent by email. No passwords to forget.
export default function SignIn() {
  const { sendCode, verifyCode } = useStore();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const validEmail = /^\S+@\S+\.\S+$/.test(email.trim());

  return (
    <View style={[s.screen, s.pad]}>
      {!sent ? (
        <>
          <Text style={[s.body, { marginBottom: space.lg }]}>Enter your email and we'll send you a 6-digit code.</Text>
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
          />
          <Button
            title={busy ? 'Sending...' : 'Send code'}
            disabled={!validEmail || busy}
            onPress={() => run(async () => {
              await sendCode(email.trim().toLowerCase());
              setSent(true);
            })}
          />
        </>
      ) : (
        <>
          <Text style={[s.body, { marginBottom: space.lg }]}>We sent a code to {email.trim()}. Enter it below.</Text>
          <Field label="Code" value={code} onChangeText={setCode} placeholder="123456" keyboardType="number-pad" autoComplete="one-time-code" maxLength={8} />
          <Button
            title={busy ? 'Checking...' : 'Continue'}
            disabled={code.length < 6 || busy}
            onPress={() => run(() => verifyCode(email.trim().toLowerCase(), code))}
          />
          <Button title="Use a different email" kind="secondary" onPress={() => { setSent(false); setCode(''); }} />
        </>
      )}
      {!!error && <Text style={{ color: '#B3261E', marginTop: space.md }}>{error}</Text>}
    </View>
  );
}
