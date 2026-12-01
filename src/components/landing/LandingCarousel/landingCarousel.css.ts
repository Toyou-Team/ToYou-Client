import { globalStyle, style } from '@vanilla-extract/css';

export const carousel = style({
  width: '100%',
});

globalStyle(`${carousel} .swiper-slide`, {
  width: '29rem',
});
