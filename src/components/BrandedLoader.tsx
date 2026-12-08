import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ERozetLogo } from './ERozetLogo';
import { EASE_EXECUTIVE } from './MotionPrimitives';

export const BrandedLoader: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => !shouldReduceMotion);

  useEffect(() => {
    if (shouldReduceMotion) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [shouldReduceMotion]);

  if (shouldReduceMotion) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="erozet-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE_EXECUTIVE }}
          className="fixed inset-0 z-50 bg-[#14243A] flex flex-col items-center justify-center px-6"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_EXECUTIVE }}
            className="flex flex-col items-center"
          >
            <ERozetLogo variant="loader" tone="light" />
            <div className="mt-6 w-44 h-[1.5px] bg-white/15 overflow-hidden">
              <motion.div
                className="h-full bg-[#C3A477]"
                style={{ transformOrigin: 'left' }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.52, ease: EASE_EXECUTIVE }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
