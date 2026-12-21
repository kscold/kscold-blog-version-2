'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { shortLinkApi } from './shortLinkApi';

const SHORT_LINKS_KEY = ['admin', 'short-links'];

export function useShortLinks() {
  return useQuery({ queryKey: SHORT_LINKS_KEY, queryFn: shortLinkApi.getLinks });
}

export function useSaveShortLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: shortLinkApi.saveLink,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SHORT_LINKS_KEY }),
  });
}
