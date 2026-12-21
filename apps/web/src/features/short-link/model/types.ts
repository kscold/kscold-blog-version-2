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
