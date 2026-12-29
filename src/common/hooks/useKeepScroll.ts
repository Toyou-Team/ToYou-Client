import { useLayoutEffect } from 'react';

const lastPositions = new Map<string, number>();

// 마지막 스크롤 위치 기억
export function useKeepScroll(key: string, isReady: boolean) {
  useLayoutEffect(() => {
    if (!isReady) return;

    window.scrollTo(0, lastPositions.get(key) ?? 0);

    const savePosition = () => lastPositions.set(key, window.scrollY);
    window.addEventListener('scroll', savePosition);
    return () => window.removeEventListener('scroll', savePosition);
  }, [key, isReady]);
}
