import { useEffect, useRef, useState } from 'react';

// Paragraph that fades in the first time it scrolls into view.
export function Reveal({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [shown, setShown] = useState(!enabled);

  useEffect(() => {
    if (!enabled || !ref.current) return;
    const el = ref.current;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [enabled]);

  return (
    <p ref={ref} className={shown ? 'reader-p reader-p-shown' : 'reader-p'}>
      {children}
    </p>
  );
}
