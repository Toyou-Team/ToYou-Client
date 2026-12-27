import { keyframes, style, styleVariants } from '@vanilla-extract/css';

import { vars } from '@/styles/theme.css';

const HEIGHT = '3.8rem';
const RADIUS = '1.2rem';
const CIRCLE = `inset(0 calc(50% - ${HEIGHT} / 2) round calc(${HEIGHT} / 2))`;
const FULL = `inset(0 round ${RADIUS})`;

// 6.4rem: 좌우 padding + 아이콘 + 간격 + 화면 여백. 그래도 화면 폭을 넘으면 그만큼 글자를 줄인다
const fitFontSize = (fontSize: string, widthInEm: number) => `min(${fontSize}, calc((100vw - 6.4rem) / ${widthInEm}))`;

const appear = keyframes({
  '0%': { opacity: 0, clipPath: CIRCLE },
  '6%, 14%': { opacity: 1, clipPath: CIRCLE },
  '32%': { clipPath: FULL },
  '80%': { opacity: 1 },
  '100%': { opacity: 0, clipPath: FULL },
});

const contentFadeIn = keyframes({
  '0%, 28%': { opacity: 0 },
  '40%, 100%': { opacity: 1 },
});

const fadeOut = keyframes({
  '0%, 80%': { opacity: 1 },
  '100%': { opacity: 0 },
});

export const item = style({
  display: 'flex',
  justifyContent: 'center',
  pointerEvents: 'none',

  selectors: {
    // sonner 기본 슬라이드 효과를 끈다. 속성 선택자를 붙여 sonner 스타일보다 우선순위를 높인다
    '&[data-sonner-toast]': {
      width: '100%',
      transition: 'none',
    },
  },
});

export const toast = style({
  display: 'flex',
  alignItems: 'center',

  height: HEIGHT,
  padding: '0.8rem 1.6rem',

  borderRadius: RADIUS,
  backgroundColor: `color-mix(in srgb, ${vars.color.neutral_950} 90%, transparent)`,

  ...vars.fontStyles.body,
  fontFamily: 'var(--font-montserrat), var(--font-pretendard-rare), var(--font-pretendard), sans-serif',
  color: vars.color.neutral_50,
  whiteSpace: 'nowrap',

  animation: `${fadeOut} 3s ease-out forwards`,
});

// 점에서 퍼지며 나타남
export const expand = style({
  '@media': {
    '(prefers-reduced-motion: no-preference)': {
      animation: `${appear} 3s ease-out forwards`,
    },
  },
});

export const above = styleVariants({
  button: { transform: 'translateY(-7.4rem)' },
  guideButton: { transform: 'translateY(-6.8rem)' },
});

// 기본은 body, 긴 문구는 caption
export const textSize = styleVariants({
  default: {},
  long: { fontSize: fitFontSize(vars.fontStyles.caption.fontSize, 26) },
  longest: { fontSize: fitFontSize(vars.fontStyles.caption.fontSize, 29.5) },
});

export const content = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.8rem',

  '@media': {
    '(prefers-reduced-motion: no-preference)': {
      selectors: {
        [`${expand} &`]: { animation: `${contentFadeIn} 3s ease-out forwards` },
      },
    },
  },
});
