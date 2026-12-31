'use client';

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';

import * as styles from './letterScrollBar.css';

interface LetterScrollBarProps {
  targetRef: RefObject<HTMLElement | null>;
  text: string;
}

// 아이폰은 스크롤할 때만 스크롤바가 보여서, 긴 편지인 걸 알 수 있게 직접 그린다
export function LetterScrollBar({ targetRef, text }: LetterScrollBarProps) {
  const [progress, setProgress] = useState<number | null>(null);
  const dragStartRef = useRef<{ y: number; scrollTop: number } | null>(null);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const update = () => {
      const maxScroll = target.scrollHeight - target.clientHeight;

      setProgress(maxScroll > 1 ? Math.min(Math.max((target.scrollTop / maxScroll) * 100, 0), 100) : null);
    };

    const observer = new ResizeObserver(update);
    observer.observe(target);
    target.addEventListener('scroll', update);

    return () => {
      observer.disconnect();
      target.removeEventListener('scroll', update);
    };
  }, [targetRef, text]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!targetRef.current || e.button !== 0) return;

    dragStartRef.current = { y: e.clientY, scrollTop: targetRef.current.scrollTop };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    const target = targetRef.current;
    const track = e.currentTarget.parentElement;
    if (!start || !target || !track) return;

    const ratio = (target.scrollHeight - target.clientHeight) / (track.clientHeight - e.currentTarget.clientHeight);
    target.scrollTop = start.scrollTop + (e.clientY - start.y) * ratio;
  };

  const handlePointerEnd = () => {
    dragStartRef.current = null;
  };

  if (progress === null) return null;

  return (
    <div className={styles.track} aria-hidden>
      <div
        className={styles.thumb}
        style={{ top: `${progress}%`, transform: `translateY(-${progress}%)` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onMouseDown={(e) => e.preventDefault()}
      />
    </div>
  );
}
