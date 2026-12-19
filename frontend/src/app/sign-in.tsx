import { Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Notice } from '@/components/Message';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { TextLink } from '@/components/TextLink';
import { useSession } from '@/features/account/SessionProvider';
import { fieldErrorsOf, messageOf } from '@/lib/apiClient';
import { useGoBack } from '@/lib/useGoBack';
import { spacing } from '@/theme';

function CloseButton({ onPress }: { onPress: () => void }) {
  return (
    <View style={{ paddingHorizontal: spacing.sm }}>
      <TextLink label="Close" onPress={onPress} />
    </View>
  );
}

export default function SignInScreen() {
  const goBack = useGoBack();
  const { signIn, register, wasSignedOut } = useSession();
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [isSending, setIsSending] = useState(false);

  const submit = async () => {
    setIsSending(true);
    setError(null);
    try {
      await (isNew ? register({ name, email, password }) : signIn({ email, password }));
      goBack();
    } catch (failure) {
      setError(failure);
    } finally {
      setIsSending(false);
    }
  };

  const errors = fieldErrorsOf(error);
  return (
    <Screen>
      {/* iPhones show no back button on a screen that slides up. */}
      <Stack.Screen options={{ headerLeft: () => <CloseButton onPress={goBack} /> }} />
      <Text variant="title">{isNew ? 'Create an account' : 'Welcome back'}</Text>
      {wasSignedOut && <Notice tone="warning" message="You were signed out. Sign in to continue." />}
      {isNew && (
        <TextField
          label="Name"
          autoComplete="name"
          textContentType="name"
          editable={!isSending}
          value={name}
          error={errors.name}
          onChangeText={setName}
        />
      )}
      <TextField
        label="Email"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="username"
        editable={!isSending}
        value={email}
        error={errors.email}
        onChangeText={setEmail}
      />
      <TextField
        label="Password"
        autoCapitalize="none"
        autoComplete={isNew ? 'new-password' : 'current-password'}
        textContentType={isNew ? 'newPassword' : 'password'}
        placeholder={isNew ? 'At least 8 characters' : undefined}
        secureTextEntry
        editable={!isSending}
        value={password}
        error={errors.password}
        onChangeText={setPassword}
        onSubmitEditing={() => void submit()}
      />
      {error !== null && <Notice tone="danger" message={messageOf(error)} />}
      <Button label={isNew ? 'Create account' : 'Sign in'} isLoading={isSending} onPress={() => void submit()} />
      <Button
        variant="plain"
        label={isNew ? 'I already have an account' : "I'm new here"}
        isDisabled={isSending}
        onPress={() => {
          setIsNew(!isNew);
          setError(null);
        }}
      />
    </Screen>
  );
}
