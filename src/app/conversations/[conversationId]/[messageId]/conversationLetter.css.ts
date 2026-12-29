import { globalStyle, keyframes, style } from '@vanilla-extract/css';

import { vars } from '@/styles/theme.css';
import { withSafeTop, withSafeBottom } from '@/styles/safeArea';

export const page = style({
  position: 'relative',

  width: '100%',
  height: '100dvh',
  overflow: 'hidden',

  backgroundColor: vars.color.neutral_100,
});

// 공통 Header 를 배경 이미지 위에 투명하게 띄우기
globalStyle(`${page} > header`, {
  position: 'absolute',
  height: withSafeTop('8rem'),
  backgroundColor: 'transparent',
});

export const track = style({
  width: '100%',
  height: '100%',

  overflowX: 'auto',
  scrollSnapType: 'x mandatory',
  overscrollBehaviorX: 'contain',

  selectors: {
    '&::-webkit-scrollbar': { display: 'none' },
  },
});

export const slides = style({
  display: 'flex',
  height: '100%',
});

const peek = keyframes({
  '0%, 100%': { transform: 'translateX(0)' },
  '25%, 60%': { transform: 'translateX(-4rem)' },
});

export const peekNext = style({
  animation: `${peek} 1.6s ease-in-out 0.4s`,
});

export const slide = style({
  flex: '0 0 100%',
  overflow: 'hidden',

  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',

  padding: `${withSafeTop('11.6rem')} 4.5rem ${withSafeBottom('12.9rem')}`,

  backgroundSize: 'cover',
  backgroundPosition: 'center',
  scrollSnapAlign: 'start',
  scrollSnapStop: 'always',
});

export const letterWrapper = style({
  display: 'flex',
  flexDirection: 'column',

  minHeight: 0,
  maxHeight: '100%',
});

export const bottom = style({
  position: 'absolute',
  left: 0,
  right: 0,
  bottom: 0,

  display: 'flex',
  justifyContent: 'center',

  padding: `0 2.4rem ${withSafeBottom('4rem')}`,
  pointerEvents: 'none',
});

// 하단 영역은 스와이프를 막지 않고, 버튼만 눌리도록
globalStyle(`${bottom} > *`, {
  pointerEvents: 'auto',
});

export const dots = style({
  display: 'flex',
  justifyContent: 'center',
  gap: '0.6rem',

  marginBottom: '5.9rem',
});

export const dot = style({
  width: '0.7rem',
  height: '0.7rem',

  borderRadius: '0.8rem',
  backgroundColor: vars.color.neutral_300,

  transition: 'width 0.2s ease, background-color 0.2s ease',
});

export const dotActive = style({
  width: '3.8rem',
  backgroundColor: vars.color.neutral_950,
});
