import { style } from '@vanilla-extract/css';

import { vars } from '@/styles/theme.css';

export const chip = style({
  height: '8rem',
  display: 'flex',
  alignItems: 'center',
  gap: '1.2rem',
  flexShrink: 0,

  margin: '0 1rem',
  padding: '1rem 1.6rem',

  borderRadius: '1.2rem',
  backgroundColor: 'rgba(238, 238, 238, 0.6)',
});

export const image = style({
  flexShrink: 0,

  width: '6rem',
  height: '6rem',
  borderRadius: '0.8rem',
  objectFit: 'cover',

  backgroundColor: vars.color.neutral_100,
});

export const info = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.4rem',

  flex: 1,
  minWidth: 0,
});

export const titleRow = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '0.8rem',
});

export const title = style({
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',

  ...vars.fontStyles.body,
  color: vars.color.neutral_950,
});

export const artist = style({
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',

  ...vars.fontStyles.body,
  color: vars.color.neutral_950,
});

export const removeButton = style({
  flexShrink: 0,

  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  padding: 0,
  border: 0,
  background: 'transparent',

  cursor: 'pointer',
});
