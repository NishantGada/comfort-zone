import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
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
      <Screen title="Account">
        <SignInPrompt
          title="You're not signed in"
          message="You can look for toilets without an account. You need one to add or rate them."
        />
      </Screen>
    );
  }
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.identity}>
          <Text variant="title">{account.name}</Text>
          <Text color="textMuted">{account.email}</Text>
        </View>
        <Button variant="plain" label="Sign out" onPress={signOut} />
      </View>
      <Text variant="heading" style={styles.subheading}>
        Toilets you added
      </Text>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  header: { flexDirection: 'row', alignItems: 'flex-start', paddingLeft: spacing.lg, paddingTop: spacing.md },
  identity: { flex: 1 },
  subheading: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  results: { flex: 1 },
  action: { padding: spacing.lg },
});
