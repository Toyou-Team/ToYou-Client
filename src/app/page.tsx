import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { LoginButtonSection } from '@/components/landing/KaKaoLoginSection/KaKaoLoginSection';
import { LandingFooter } from '@/components/landing/LandingFooter/LandingFooter';
import { LandingCarousel } from '@/components/landing/LandingCarousel/LandingCarousel';
import { RestrictedSignupModal } from '@/components/landing/RestrictedSignupModal/RestrictedSignupModal';
import * as styles from './landing.css';
import { LOGGED_IN_COOKIE } from '@/common/apis/token';

export default async function LandingPage() {
  if ((await cookies()).has(LOGGED_IN_COOKIE)) redirect('/home');

  return (
    <>
      <div className={styles.landingPageWrapper}>
        <LandingCarousel />

        <h1 className={styles.landingPageTitle}>
          to you
          <span className={styles.landingPageDescription}>오늘, 누군가에게 보내는 마음</span>
        </h1>

        <LoginButtonSection />

        <RestrictedSignupModal />
      </div>

      <LandingFooter />
    </>
  );
}
