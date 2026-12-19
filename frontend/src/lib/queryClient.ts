import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';

import { ApiError } from './apiClient';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Only retry, once, when the server could not be reached; other errors would just repeat.
      retry: (failures, error) => error instanceof ApiError && error.status === 0 && failures < 1,
    },
  },
});

/** Refreshes old data when someone returns to the app. Browsers already do this by themselves. */
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'));
}
