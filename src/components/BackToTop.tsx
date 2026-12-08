import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { EASE_EXECUTIVE } from './MotionPrimitives';

export const BackToTop: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 450);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (shouldReduceMotion) {
    if (!visible) return null;
    return (
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0 })}
        aria-label="Back to top"
        className="fixed bottom-6 right-6 z-30 w-11 h-11 bg-[#14243A] text-white border border-[#C3A477]/45 flex items-center justify-center shadow-md hover:bg-[#1E3350] transition-colors cursor-pointer"
      >
        <ArrowUp className="w-4 h-4 text-[#C3A477]" />
      </button>
    );
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.25, ease: EASE_EXECUTIVE }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-6 right-6 z-30 w-11 h-11 bg-[#14243A] text-white border border-[#C3A477]/45 flex items-center justify-center shadow-lg hover:bg-[#1E3350] hover:border-[#C3A477] transition-colors cursor-pointer group"
        >
          <ArrowUp className="w-4 h-4 text-[#C3A477] transition-transform duration-150 group-hover:-translate-y-0.5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
