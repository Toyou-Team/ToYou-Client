import { useEffect, useRef, type RefObject } from 'react';

// rootRef 를 넘기면 화면이 아닌 그 목록 안에서 스크롤할 때를 감지
export function useInfiniteScroll<T extends Element = HTMLDivElement>(
  onLoadMore: () => void,
  enabled: boolean,
  rootRef?: RefObject<Element | null>,
) {
  const targetRef = useRef<T>(null);
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const target = targetRef.current;
    if (!target || !enabled) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onLoadMoreRef.current();
      },
      { root: rootRef?.current, rootMargin: '160px' },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [enabled, rootRef]);

  return targetRef;
}
