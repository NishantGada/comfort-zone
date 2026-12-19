import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Text } from '@/components/Text';
import { useSession } from '@/features/account/SessionProvider';
import { SignInPrompt } from '@/features/account/SignInPrompt';
import { useMyToilets } from '@/features/toilets/queries';
import { ToiletResults } from '@/features/toilets/ToiletResults';
import { spacing, theme } from '@/theme';

export default function AccountScreen() {
  const router = useRouter();
  const { account, signOut } = useSession();
  const query = useMyToilets(account !== null);

  if (!account) {
    return (
      <Screen header={<ScreenHeader icon="person" title="Account" />}>
        <SignInPrompt
          title="You're not signed in"
          message="You can look for toilets without an account. You need one to add or rate them."
        />
      </Screen>
    );
  }
  return (
    <View style={styles.screen}>
      <ScreenHeader icon="person" title={account.name} subtitle={account.email} />
      <View style={styles.subheading}>
        <Text variant="heading">Toilets you added</Text>
        <Button variant="plain" label="Sign out" onPress={signOut} />
      </View>
      <View style={styles.results}>
        <ToiletResults
          showsStatus
          query={query}
          emptyTitle="None yet"
          emptyMessage="Toilets you add will show up here, along with how checking is going."
        />
      </View>
      {query.data?.length === 0 && (
        <View style={styles.action}>
          <Button label="Add a toilet" onPress={() => router.navigate('/add')} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  subheading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: spacing.lg,
    paddingTop: spacing.sm,
  },
  results: { flex: 1 },
  action: { padding: spacing.lg },
});
