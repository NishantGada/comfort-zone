import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/Message';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Text } from '@/components/Text';
import { TextLink } from '@/components/TextLink';
import { useSession } from '@/features/account/SessionProvider';
import { SignInPrompt } from '@/features/account/SignInPrompt';
import { useMyToilets } from '@/features/toilets/queries';
import { ToiletResults } from '@/features/toilets/ToiletResults';
import { spacing, theme } from '@/theme';

export default function AccountScreen() {
  const router = useRouter();
  const { account, wasSignedOut, signOut } = useSession();
  const query = useMyToilets(account !== null);

  if (!account) {
    return (
      <Screen header={<ScreenHeader icon="person" title="Account" />}>
        <SignInPrompt
          title={wasSignedOut ? 'You were signed out' : "You're not signed in"}
          message="You can look for toilets without an account. You need one to add or rate them."
        />
      </Screen>
    );
  }
  return (
    <View style={styles.screen}>
      <ScreenHeader icon="person" title={account.name} subtitle={account.email} />
      <ToiletResults
        showsStatus
        query={query}
        top={
          <View style={styles.row}>
            <Text variant="heading">Toilets you added</Text>
            <TextLink label="Sign out" onPress={signOut} />
          </View>
        }
        empty={
          <EmptyState
            icon="add-circle-outline"
            title="None yet"
            message="Toilets you add will show up here, along with how checking is going."
            action={{ label: 'Add a toilet', onPress: () => router.navigate('/add') }}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
});
