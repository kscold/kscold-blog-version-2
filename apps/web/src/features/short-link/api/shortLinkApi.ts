import { apiClient } from '@/shared/api/api-client';
import type { SaveShortLinkInput, ShortLink } from '../model/types';

export const shortLinkApi = {
  getLinks: () => apiClient.get<ShortLink[]>('/admin/short-links'),
  saveLink: (input: SaveShortLinkInput) => apiClient.post<void>('/admin/short-links', input),
};
