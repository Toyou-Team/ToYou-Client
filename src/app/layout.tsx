import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { GoogleTagManager } from '@next/third-parties/google';

import '@/styles/global.css';
import { pretendardRare } from '@/fonts/pretendardRare';
import { themeClass } from '@/styles/theme.css';

import Providers from './providers';

const pretendard = localFont({
  src: '../fonts/PretendardVariable-common.woff2',
  weight: '45 920',
  display: 'swap',
  variable: '--font-pretendard',
});

// Montserrat : 영문
// Pretendard : 한글, 숫자
const montserrat = localFont({
  src: '../fonts/Montserrat-latin.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-montserrat',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0041-005A, U+0061-007A, U+00C0-024F' }],
});

// 영문 토큰(en*)은 숫자까지 Montserrat
const montserratWithNumber = localFont({
  src: '../fonts/Montserrat-latin.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-montserrat-with-number',
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL('https://to-you.kr'),
  title: '투유(To You) | 편지로 이어지는 대화',
  description: '편지를 쓰고, 결이 맞는 사람과 대화가 이어지는 경험',
  openGraph: { type: 'website', siteName: '투유(To You)', locale: 'ko_KR' },
  // 홈 화면에 추가한 웹앱에서만 적용
  other: { 'apple-mobile-web-app-status-bar-style': 'black-translucent' },
};

// iOS/Safari 클릭 시 확대 방지
// viewportFit: 상태 바/홈 바 영역까지 그린다. 여백은 styles/safeArea 로 처리
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: 'transparent',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      {process.env.NEXT_PUBLIC_GTM_ID && <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID} />}
      <body
        className={`${pretendard.variable} ${pretendardRare.variable} ${montserrat.variable} ${montserratWithNumber.variable} ${themeClass}`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
