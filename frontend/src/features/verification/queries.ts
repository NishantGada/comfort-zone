import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useRefreshToilets } from '@/features/toilets/queries';
import type { Toilet } from '@/features/toilets/types';

import { verificationApi } from './api';

const PENDING = ['verification', 'pending'];

export type Decision = { isApproved: true } | { isApproved: false; reason: string };

export function usePendingToilets() {
  return useQuery({ queryKey: PENDING, queryFn: verificationApi.pending });
}

export function useDecide(toilet: Toilet) {
  const client = useQueryClient();
  const refreshToilets = useRefreshToilets();
  return useMutation({
    mutationFn: (decision: Decision) =>
      decision.isApproved ? verificationApi.approve(toilet) : verificationApi.reject(toilet, decision.reason),
    // Also refresh after an error, because it usually means the listing has changed.
    onSettled: () => {
      void client.invalidateQueries({ queryKey: PENDING });
      void refreshToilets();
    },
  });
}
