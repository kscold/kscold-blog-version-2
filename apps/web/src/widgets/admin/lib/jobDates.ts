const seoul = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function koreanTime(date = new Date()) {
  return seoul.format(date).replace(' ', 'T');
}

export function jobDate(value: string) {
  return value ? value.replaceAll('-', '.').replace('T', ' ') : '미확인';
}

export function deadlineLabel(value: string, now: string) {
  if (!value) return '';
  if ((value.length === 10 ? value + 'T23:59' : value) < now) return '마감';
  const days = (Date.parse(value.slice(0, 10)) - Date.parse(now.slice(0, 10))) / 86400000;
  if (days === 0) return '오늘 마감';
  return days <= 14 ? `D-${days}` : '';
}
