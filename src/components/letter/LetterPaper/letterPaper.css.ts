import { style } from '@vanilla-extract/css';

import { vars } from '@/styles/theme.css';

export const paper = style({
  display: 'flex',
  flexDirection: 'column',

  width: '100%',
  maxHeight: '45rem',
  minHeight: 0,
  backgroundColor: vars.color.neutral_50,
});

export const letter = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.6rem',

  minHeight: 0,
  padding: '2rem 2.5rem',
});

export const bodyWrapper = style({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',

  marginInline: '-2.5rem',
  paddingInline: '2.5rem',
  minHeight: 0,
});

export const body = style({
  minHeight: 0,
  overflowY: 'auto',
  overscrollBehaviorY: 'contain',
  scrollbarWidth: 'none',

  ...vars.fontStyles.body,
  color: vars.color.neutral_900,
  whiteSpace: 'pre-line',
  wordBreak: 'keep-all',

  selectors: {
    '&::-webkit-scrollbar': { display: 'none' },
  },
});

export const divider = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.8rem',

  selectors: {
    '&::before, &::after': {
      content: '""',
      flex: 1,
      height: '1px',
      backgroundColor: vars.color.neutral_600,
    },
  },
});

export const dividerText = style({
  ...vars.fontStyles.label,
  color: vars.color.neutral_600,
  whiteSpace: 'nowrap',
});

export const hiddenBody = style([
  body,
  {
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 6,
    overflow: 'hidden',
    // 화면이 작으면 보이는 본문보다 흐린 부분이 먼저 줄어들도록
    flexShrink: 999,

    filter: 'blur(3px)',
    maskImage: 'linear-gradient(to bottom, rgb(0 0 0 / 60%), transparent 90%)',
    userSelect: 'none',
  },
]);

export const date = style({
  flexShrink: 0,
  alignSelf: 'flex-end',
  marginTop: 'auto',

  ...vars.fontStyles.caption,
  color: vars.color.neutral_600,
});

export const song = style({
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  gap: '1.2rem',

  height: '8rem',
  margin: '0 1rem 2rem',
  padding: '1rem 1.6rem',

  borderRadius: '1.2rem',
  backgroundColor: 'rgba(238, 238, 238, 0.3)',
});

export const albumImage = style({
  flexShrink: 0,

  width: '6rem',
  height: '6rem',
  borderRadius: '0.6rem',
  objectFit: 'cover',
});

export const songInfo = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.4rem',

  minWidth: 0,
});

export const songTitle = style({
  ...vars.fontStyles.body,
  color: vars.color.neutral_950,

  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
});

export const songArtist = style({
  ...vars.fontStyles.caption,
  color: vars.color.neutral_950,
});
