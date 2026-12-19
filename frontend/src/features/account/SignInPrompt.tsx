import { useRouter } from 'expo-router';

import { EmptyState } from '@/components/Message';

/** Stands in for something that needs an account. */
export function SignInPrompt({ title, message }: { title: string; message: string }) {
  const router = useRouter();
  return (
    <EmptyState
      icon="person-circle-outline"
      title={title}
      message={message}
      action={{ label: 'Sign in or create an account', onPress: () => router.push('/sign-in') }}
    />
  );
}
