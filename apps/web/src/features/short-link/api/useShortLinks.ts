'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { shortLinkApi } from './shortLinkApi';
import type { ShortLinkAnalyticsQuery } from '../model/types';

const SHORT_LINKS_KEY = ['admin', 'short-links'];

export function useShortLinks() {
  return useQuery({ queryKey: SHORT_LINKS_KEY, queryFn: shortLinkApi.getLinks });
}

export function useShortLinkAnalytics(query: ShortLinkAnalyticsQuery) {
  return useQuery({
    queryKey: [...SHORT_LINKS_KEY, 'analytics', query],
    queryFn: () => shortLinkApi.getAnalytics(query),
    placeholderData: previous => previous,
  });
}

export function useSaveShortLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: shortLinkApi.saveLink,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SHORT_LINKS_KEY }),
  });
}
