'use client';

import { useEffect, useState, type RefObject } from 'react';

type UseInViewOptions = {
  margin?: string;
  once?: boolean;
};

export function useInView(
  ref: RefObject<Element | null>,
  { margin = '0px', once = false }: UseInViewOptions = {},
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(0);
        if (!entry) return;
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin: margin },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, margin, once]);

  return inView;
}
