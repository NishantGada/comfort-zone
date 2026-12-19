import { Tabs } from 'expo-router';
import { Platform, type ColorValue } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { useSession } from '@/features/account/SessionProvider';
import { theme } from '@/theme';

/** Shows the filled version of an icon on the selected tab. */
function tabIcon(name: IconName, selectedName: IconName) {
  return ({ focused }: { focused: boolean; color: ColorValue }) => (
    <Icon name={focused ? selectedName : name} size={24} color={focused ? 'primary' : 'textMuted'} />
  );
}

export default function TabLayout() {
  const { isCompany } = useSession();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: Platform.OS === 'android',
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border },
        sceneStyle: { backgroundColor: theme.colors.background },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Nearby', tabBarIcon: tabIcon('map-outline', 'map') }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: tabIcon('search-outline', 'search') }} />
      <Tabs.Screen name="add" options={{ title: 'Add', tabBarIcon: tabIcon('add-circle-outline', 'add-circle') }} />
      <Tabs.Protected guard={isCompany}>
        <Tabs.Screen
          name="review"
          options={{ title: 'Review', tabBarIcon: tabIcon('checkmark-done-outline', 'checkmark-done') }}
        />
      </Tabs.Protected>
      <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: tabIcon('person-outline', 'person') }} />
    </Tabs>
  );
}
