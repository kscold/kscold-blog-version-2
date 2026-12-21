import { apiClient } from '@/shared/api/api-client';
import type {
  SaveShortLinkInput,
  ShortLink,
  ShortLinkAnalytics,
  ShortLinkAnalyticsQuery,
} from '../model/types';

export const shortLinkApi = {
  getLinks: () => apiClient.get<ShortLink[]>('/admin/short-links'),
  getAnalytics: (query: ShortLinkAnalyticsQuery) =>
    apiClient.get<ShortLinkAnalytics>('/admin/short-links/analytics', {
      params: { days: query.days, ...(query.code ? { code: query.code } : {}) },
    }),
  saveLink: (input: SaveShortLinkInput) => apiClient.post<void>('/admin/short-links', input),
};
