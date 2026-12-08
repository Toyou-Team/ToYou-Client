'use client';

import { Autoplay } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';

import ImgMockCard from '@/assets/imgs/img_mock_card.png';
import ImgMockCard2 from '@/assets/imgs/img_mock_card_2.png';
import { LetterCard } from '@/components/common/LetterCard/LetterCard';

import * as styles from './landingCarousel.css';

const CARDS = [
  {
    nickname: '12월',
    backgroundImage: ImgMockCard,
    message:
      '오늘은 별일 없이 지나간 하루였어요. 그런데 그게 꽤 괜찮게 느껴졌어요. 예전에는 뭔가 특별한 일이 있어야 좋은 하루라고 생각했는데, 요즘은 아무 일 없는 날이 고마워요. 좋은 하루 보내세요.',
  },
  {
    nickname: '산책',
    showProfileIcon: true,
    message:
      '오늘 동네 산책을 하다가 강아지 한 마리랑 눈이 마주쳤어요. 꼬리를 흔들어줘서 하루 종일 기분이 좋았어요. 이런 작은 일로 하루가 좋아지는 게 신기해요. 오늘을 좋게 만들어 준 강아지에게 고마워요.',
  },
  {
    nickname: '여름 복숭아',
    backgroundImage: ImgMockCard2,
    isDarkBackground: true,
    showProfileIcon: true,
    message:
      '여행을 가고 싶은데 시간이 잘 안 나네요. 그래서 요즘은 가고 싶은 곳 목록만 늘려가고 있어요. 지금 1순위는 바다가 보이는 조용한 마을이에요. 언젠가 꼭 가보고 싶은 곳이에요. 함께 갈까요?',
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
      allowTouchMove={false}
      autoplay={{ delay: 1500 }}
    >
      {SLIDES.map((card, index) => (
        <SwiperSlide key={index}>
          <LetterCard {...card} width={30} height={40} profileImageSize={4} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
