import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

export const EASE_EXECUTIVE = [0.16, 1, 0.3, 1] as const;
export const EASE_GENTLE = [0.22, 1, 0.36, 1] as const;

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  target,
  suffix = '',
  durationMs = 1300,
  className = '',
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(target);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(target);
      return;
    }
    if (!isInView || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // Smooth cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      setDisplayValue(current);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(target);
      }
    };

    setDisplayValue(0);
    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [isInView, target, durationMs, shouldReduceMotion]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {displayValue.toLocaleString('en-US')}
      {suffix}
    </span>
  );
};

interface StaggeredHeadlineProps {
  text: string;
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2';
}

export const StaggeredHeadline: React.FC<StaggeredHeadlineProps> = ({
  text,
  className = '',
  delay = 0.12,
  as = 'h1',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const words = text.split(' ');
  const Tag = as;

  if (shouldReduceMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0">
          <motion.span
            className="inline-block"
            initial={{ y: '105%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.62,
              delay: delay + index * 0.045,
              ease: EASE_EXECUTIVE,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

interface EditorialRuleProps {
  className?: string;
  origin?: 'left' | 'center';
  delay?: number;
}

export const EditorialRule: React.FC<EditorialRuleProps> = ({
  className = 'w-16 h-[1px] bg-[#C3A477]',
  origin = 'left',
  delay = 0.1,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className} aria-hidden="true" />;
  }

  return (
    <motion.div
      aria-hidden="true"
      className={className}
      style={{ transformOrigin: origin === 'center' ? 'center' : 'left' }}
      initial={{ scaleX: 0, opacity: 0.4 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.7, delay, ease: EASE_EXECUTIVE }}
    />
  );
};

interface ImageRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const ImageReveal: React.FC<ImageRevealProps> = ({
  children,
  className = '',
  delay = 0.05,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.035 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, delay, ease: EASE_EXECUTIVE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
