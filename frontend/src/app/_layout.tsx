import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { SessionProvider } from '@/features/account/SessionProvider';
import { SearchAreaProvider } from '@/features/location/SearchAreaProvider';
import { queryClient } from '@/lib/queryClient';
import { theme } from '@/theme';

export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <SearchAreaProvider>
          <StatusBar style={theme.statusBar} />
          <Stack
            screenOptions={{
              headerTintColor: theme.colors.primary,
              headerTitleStyle: { color: theme.colors.text },
              headerStyle: { backgroundColor: theme.colors.background },
              headerShadowVisible: false,
              headerBackButtonDisplayMode: 'minimal',
              contentStyle: { backgroundColor: theme.colors.background },
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="toilet/[id]/index" options={{ title: '' }} />
            <Stack.Screen name="toilet/[id]/edit" options={{ title: 'Edit toilet' }} />
            <Stack.Screen name="sign-in" options={{ title: '', presentation: 'modal' }} />
          </Stack>
        </SearchAreaProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}
