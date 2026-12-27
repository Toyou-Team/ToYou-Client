export const typography = {
  fontSize: {
    scale: {
      100: '1.1rem',
      200: '1.3rem',
      300: '1.4rem',
      400: '1.6rem',
      500: '1.8rem',
      600: '2rem',
      700: '3.6rem',
    },

    display: '3.6rem',
    title: '2rem',
    subtitle: '1.6rem',
    body: '1.3rem',
    caption: '1.2rem',
    label: '1rem',
  },

  fontWeight: {
    semibold: '600',
    medium: '500',
    regular: '400',
  },

  lineHeight: {
    default: '160%',
  },

  letterSpacing: {
    default: '-2.5%',
    wide: '10%',
  },

  fontFamily: {
    english: 'var(--font-montserrat-with-number), var(--font-pretendard-rare), var(--font-pretendard), sans-serif',
  },
} as const;
