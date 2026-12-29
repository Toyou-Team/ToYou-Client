'use client';

import { useEffect, useRef, useState } from 'react';

import clsx from 'clsx';

import type { Delivery } from '@/common/apis/delivery';
import { useDragScroll } from '@/common/hooks/useDragScroll';
import { LetterCard } from '@/components/common/LetterCard/LetterCard';
import { formatExpiresIn } from '@/utils/date';

import * as styles from './letterCarousel.css';

interface LetterCarouselProps {
  deliveries: Delivery[];
  // 더받기로 받은 첫 편지
  newLetterId?: string;
  onSelect?: (delivery: Delivery) => void;
}

// 마지막으로 본 편지 및 캐러샐 위치를 기억
const LAST_SELECTED_KEY = 'toyou_home_last_letter';

const getLastSelectedId = () => (typeof window === 'undefined' ? null : sessionStorage.getItem(LAST_SELECTED_KEY));

const scrollTrackToIndex = (track: HTMLUListElement | null, index: number, behavior: ScrollBehavior) => {
  const slide = track?.children[index] as HTMLElement | undefined;
  if (!track || !slide) return;

  const maxScrollLeft = track.scrollWidth - track.clientWidth;
  const centeredLeft = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;

  track.scrollTo({ left: Math.min(Math.max(centeredLeft, 0), maxScrollLeft), behavior });
};

export function LetterCarousel({ deliveries, newLetterId, onSelect }: LetterCarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [initialIndex] = useState(() =>
    Math.max(
      0,
      deliveries.findIndex(({ id }) => id === getLastSelectedId()),
    ),
  );
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const dragHandlers = useDragScroll(styles.slide);

  // 돌아온 위치로 애니메이션 없이 바로 이동
  useEffect(() => {
    scrollTrackToIndex(trackRef.current, initialIndex, 'instant');
  }, [initialIndex]);

  // 더받기 한 편지는 맨 앞에 추가
  useEffect(() => {
    if (newLetterId) scrollTrackToIndex(trackRef.current, 0, 'smooth');
  }, [newLetterId]);

  const handleSelect = (delivery: Delivery) => {
    sessionStorage.setItem(LAST_SELECTED_KEY, delivery.id);
    onSelect?.(delivery);
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;

    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    const slides = Array.from(track.children) as HTMLElement[];

    let closestIndex = 0;
    let closestDistance = Infinity;

    slides.forEach((slide, index) => {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const distance = Math.abs(slideCenter - trackCenter);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setActiveIndex(closestIndex);
    sessionStorage.setItem(LAST_SELECTED_KEY, deliveries[closestIndex].id);
  };

  const scrollToIndex = (index: number) => scrollTrackToIndex(trackRef.current, index, 'smooth');

  return (
    <div className={styles.carousel}>
      <ul ref={trackRef} className={styles.track} onScroll={handleScroll} {...dragHandlers}>
        {deliveries.map((delivery) => (
          <li key={delivery.id} className={styles.slide}>
            <div
              className={styles.cardButton}
              role="button"
              tabIndex={0}
              onClick={() => handleSelect(delivery)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleSelect(delivery);
                }
              }}
            >
              <LetterCard
                nickname={delivery.content.author.nickname}
                message={delivery.content.isTruncated ? `${delivery.content.body.trimEnd()}…` : delivery.content.body}
                profileImage={delivery.content.author.profileImage?.url}
                backgroundImage={delivery.content.image?.url}
                isDarkBackground={!!delivery.content.image?.isDark}
                expiresText={delivery.selectedAt ? '답장을 기다리는 중...' : formatExpiresIn(delivery.expiresAt)}
                isMuted={delivery.selectedAt !== null}
                song={
                  delivery.content.spotify
                    ? {
                        title: delivery.content.spotify.title,
                        artist: delivery.content.spotify.artist,
                        albumImage: delivery.content.spotify.albumImageUrl ?? undefined,
                      }
                    : undefined
                }
              />
            </div>
          </li>
        ))}
      </ul>

      <div className={styles.dots} role="tablist" aria-label="편지 목록">
        {deliveries.map((delivery, index) => (
          <button
            key={delivery.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`${index + 1}번째 편지 보기`}
            className={clsx(styles.dot, index === activeIndex && styles.dotActive)}
            onClick={() => scrollToIndex(index)}
          />
        ))}
      </div>
    </div>
  );
}
