import { useRef, type DragEvent, type MouseEvent, type PointerEvent } from 'react';

const CLICK_TOLERANCE = 5;
const SWIPE_THRESHOLD = 40;

// 웹에서 편지함 넘겨볼 때 스와이프 가능하도록 수정
export function useDragScroll(slideClassName: string) {
  const hasDraggedRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    hasDraggedRef.current = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const { signal } = controller;

    const track = event.currentTarget;
    const slides = Array.from(track.getElementsByClassName(slideClassName));
    const startX = event.clientX;
    const startLeft = track.scrollLeft;

    // 슬라이드를 가운데에 두는 스크롤 위치
    const getSlideLeft = (slide: Element) => {
      const slideRect = slide.getBoundingClientRect();
      const trackRect = track.getBoundingClientRect();
      const left = track.scrollLeft + slideRect.left - trackRect.left - (trackRect.width - slideRect.width) / 2;

      return Math.min(Math.max(left, 0), track.scrollWidth - track.clientWidth);
    };

    const slideLefts = slides.map(getSlideLeft);
    const distances = slideLefts.map((left) => Math.abs(left - startLeft));
    const startIndex = distances.indexOf(Math.min(...distances));

    const handleMove = (moveEvent: globalThis.PointerEvent) => {
      const movedX = moveEvent.clientX - startX;
      if (!hasDraggedRef.current && Math.abs(movedX) < CLICK_TOLERANCE) return;

      hasDraggedRef.current = true;

      track.style.scrollSnapType = 'none';
      track.scrollLeft = startLeft - movedX;
    };

    const handleEnd = (endEvent: globalThis.PointerEvent) => {
      window.removeEventListener('pointermove', handleMove);
      if (!hasDraggedRef.current) return;

      const movedX = endEvent.clientX - startX;
      const step = Math.abs(movedX) < SWIPE_THRESHOLD ? 0 : -Math.sign(movedX);
      const targetLeft = slideLefts[Math.min(Math.max(startIndex + step, 0), slides.length - 1)];

      const restoreSnap = () => {
        if (Math.abs(track.scrollLeft - targetLeft) > 1) return;
        track.style.scrollSnapType = '';
        controller.abort();
      };

      track.addEventListener('scroll', restoreSnap, { signal });
      track.scrollTo({ left: targetLeft, behavior: 'smooth' });
      restoreSnap();
    };

    window.addEventListener('pointermove', handleMove, { signal });
    window.addEventListener('pointerup', handleEnd, { signal, once: true });
    window.addEventListener('pointercancel', handleEnd, { signal, once: true });
  };

  return {
    onPointerDown: handlePointerDown,
    onClickCapture: (event: MouseEvent) => {
      if (hasDraggedRef.current) event.stopPropagation();
    },
    onDragStart: (event: DragEvent) => event.preventDefault(),
  };
}
