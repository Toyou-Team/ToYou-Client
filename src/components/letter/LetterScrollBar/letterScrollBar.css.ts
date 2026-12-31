import { style } from '@vanilla-extract/css';

import { vars } from '@/styles/theme.css';

export const track = style({
  position: 'absolute',
  gridArea: '1 / 1',
  top: 0,
  bottom: 0,
  right: '1.1rem',

  width: '0.5rem',
  pointerEvents: 'none',
});

export const thumb = style({
  position: 'absolute',

  width: '100%',
  height: '20rem',
  // 화면이 작아 본문이 짧으면 막대도 줄인다
  maxHeight: '75%',

  borderRadius: '0.5rem',
  backgroundColor: vars.color.neutral_300,

  cursor: 'pointer',
  pointerEvents: 'auto',
  touchAction: 'none',

  '::before': {
    content: '""',
    position: 'absolute',
    inset: '0 -0.9rem',
  },
});
