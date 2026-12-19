import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { SessionProvider } from '@/features/account/SessionProvider';
import { SearchAreaProvider } from '@/features/location/SearchAreaProvider';
import { queryClient } from '@/lib/queryClient';
import { theme } from '@/theme';
import { fontFiles, fonts } from '@/theme/fonts';

export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  const [areFontsLoaded, fontError] = useFonts(fontFiles);
  // If the fonts can't load, carry on with the phone's own font.
  if (!areFontsLoaded && !fontError) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <SearchAreaProvider>
          <StatusBar style={theme.statusBar} />
          <Stack
            screenOptions={{
              headerTintColor: theme.colors.primary,
              headerTitleStyle: { color: theme.colors.text, fontFamily: fonts.heading },
              headerStyle: { backgroundColor: theme.colors.background },
              headerShadowVisible: false,
              headerBackButtonDisplayMode: 'minimal',
              contentStyle: { backgroundColor: theme.colors.background },
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="toilet/[id]/index" options={{ title: '' }} />
            <Stack.Screen name="toilet/[id]/edit" options={{ title: 'Edit toilet' }} />
            <Stack.Screen
              name="sign-in"
              options={{ title: '', presentation: 'fullScreenModal' }}
            />
          </Stack>
        </SearchAreaProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}
