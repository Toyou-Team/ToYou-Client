'use client';

import { Autoplay } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';

import ImgMockCard from '@/assets/imgs/img_mock_card.png';
import { LetterCard } from '@/components/common/LetterCard/LetterCard';

import * as styles from './landingCarousel.css';

// TODO: 시안 확정되면 카드 내용 교체
const CARDS = [
  {
    nickname: '여름 복숭아',
    message: `오늘 하루, 잘 보내고 있나요?
저는 평소와 똑같이 아침에 일어나 커피를 내렸어요. 무언가를 오래 좋아해본 적은 없지만 아침에 마시는 커피를 좋아해요. 산미는 없는 원두가 제 취향이에요`,
  },
  {
    nickname: '샤워젤과 소다수',
    message: `세상에서 가장 느린 산책로
쓰러진 풍경을 사랑하는 게 우리의 재능이지
네 손의 아이스크림과 내 손의 소다수는 맛이 달라요.`,
  },
  {
    nickname: '비 오는 오후',
    message: `창밖에 비가 와서 오랜만에 편지를 써요.
누군가 이 편지를 읽고 잠깐이라도 웃었으면 좋겠어요.`,
  },
];

const SLIDES = [...CARDS, ...CARDS];

export function LandingCarousel() {
  return (
    <Swiper
      className={styles.carousel}
      modules={[Autoplay]}
      slidesPerView="auto"
      centeredSlides
      spaceBetween={16}
      loop
      autoplay={{ delay: 3000, disableOnInteraction: false }}
    >
      {SLIDES.map((card, index) => (
        <SwiperSlide key={index}>
          <LetterCard {...card} width={29} height={38.5} backgroundImage={ImgMockCard} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
