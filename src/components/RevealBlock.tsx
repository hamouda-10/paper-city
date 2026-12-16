import React, { useEffect, useRef, useState } from 'react';

interface RevealBlockProps {
  children: React.ReactNode;
  delay?: number; // seconds
  className?: string;
  style?: React.CSSProperties;
}

export const RevealBlock: React.FC<RevealBlockProps> = ({
  children,
  delay = 0,
  className = '',
  style,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-block ${visible ? 'is-visible' : ''} ${className}`}
      style={{
        transitionDelay: `${delay}s`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
