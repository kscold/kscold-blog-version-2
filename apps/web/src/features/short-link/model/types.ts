export interface ShortLink {
  id: string;
  code: string;
  label: string;
  destinationUrl: string;
  source: string;
  campaign?: string | null;
  active: boolean;
  createdAt?: string;
  totalClicks: number;
  clicksLast7Days: number;
  clicksLast30Days: number;
  uniqueVisitorDaysLast30Days: number;
  lastClickedAt?: string | null;
}

export interface SaveShortLinkInput {
  code: string;
  label: string;
  destinationUrl: string;
  source: string;
  campaign?: string;
  active: boolean;
}

export interface ShortLinkBucket {
  key: string;
  clicks: number;
}

export interface ShortLinkDailyPoint {
  date: string;
  clicks: number;
  uniqueVisitors: number;
}

export interface ShortLinkAnalytics {
  totalClicks: number;
  uniqueVisitors: number;
  daily: ShortLinkDailyPoint[];
  bySource: ShortLinkBucket[];
  byCode: ShortLinkBucket[];
  byReferrer: ShortLinkBucket[];
  byDevice: ShortLinkBucket[];
  byOs: ShortLinkBucket[];
  byBrowser: ShortLinkBucket[];
  byLanguage: ShortLinkBucket[];
  byHour: ShortLinkBucket[];
}

export interface ShortLinkAnalyticsQuery {
  days: number;
  code?: string;
}
