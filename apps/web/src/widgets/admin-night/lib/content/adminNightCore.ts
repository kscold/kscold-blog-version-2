import type { AdminNightParticipationMode } from '../adminNightSlots';

export const ADMIN_NIGHT_PARTICIPATION_OPTIONS: {
  value: AdminNightParticipationMode;
  label: string;
}[] = [
  { value: 'ONLINE', label: '온라인' },
  { value: 'OFFLINE', label: '오프라인' },
  { value: 'FLEXIBLE', label: '둘 다 가능' },
];

export const ADMIN_NIGHT_HERO_TITLE = '퇴근 후, 각자 할 일을 끝내는 밤';
