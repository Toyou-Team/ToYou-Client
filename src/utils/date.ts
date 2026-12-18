const pad = (value: number) => String(value).padStart(2, '0');

// 오후 09:33 (padHour 가 false 면 오후 9:33)
const formatClock = (date: Date, padHour = true) => {
  const hours = date.getHours();
  const hour = hours % 12 || 12;

  return `${hours < 12 ? '오전' : '오후'} ${padHour ? pad(hour) : hour}:${pad(date.getMinutes())}`;
};

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// 오후 09:33
export const formatTime = (isoString: string) => formatClock(new Date(isoString));

// 26.09.03
export const formatDotDate = (date: Date) =>
  `${String(date.getFullYear()).slice(2)}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;

// 2026년 09월 03일
export const formatDay = (isoString: string) => {
  const date = new Date(isoString);

  return `${date.getFullYear()}년 ${pad(date.getMonth() + 1)}월 ${pad(date.getDate())}일`;
};

// 2026.11.10 (기기 시간대와 상관없이 한국 시간)
export const formatKoreanDay = (isoString: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date(isoString)).replaceAll('-', '.');

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

// 2026년 10월 11일 (일) 오후 7:25
export const formatDateTime = (isoString: string) => {
  const date = new Date(isoString);

  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAYS[date.getDay()]}) ${formatClock(date, false)}`;
};

// 오늘이면 시각, 어제면 '어제', 그 이전이면 9월 4일
export const formatRelativeDay = (isoString: string) => {
  const date = new Date(isoString);
  const today = new Date();
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);

  if (isSameDay(date, today)) return formatTime(isoString);
  if (isSameDay(date, yesterday)) return '어제';

  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
};

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// 3일 후 사라져요! / 5시간 후 사라져요! / 20분 후 사라져요!
export const formatExpiresIn = (isoString: string) => {
  const remaining = new Date(isoString).getTime() - Date.now();

  if (remaining >= DAY) return `${Math.ceil(remaining / DAY)}일 후 사라져요!`;
  if (remaining >= HOUR) return `${Math.ceil(remaining / HOUR)}시간 후 사라져요!`;

  return `${Math.max(1, Math.ceil(remaining / (60 * 1000)))}분 후 사라져요!`;
};

const DELIVERY_HOURS = [12, 18, 21];

// 다음 배달 회차 시각 (21시 이후면 내일 12시)
export const formatNextDeliveryHour = () => {
  const hour = new Date().getHours();
  const next = DELIVERY_HOURS.find((deliveryHour) => deliveryHour > hour);

  return next ? `${next}시` : `내일 ${DELIVERY_HOURS[0]}시`;
};

// 23:39:12
export const formatCountdown = (seconds: number) =>
  [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(':');
