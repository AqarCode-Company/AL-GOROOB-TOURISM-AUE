import { motion, useScroll, useSpring } from 'motion/react';

interface ScrollProgressBarProps {
  className?: string;
}

export function ScrollProgressBar({ className = '' }: ScrollProgressBarProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className={`fixed top-0 inset-x-0 h-[2.5px] bg-[#C6A36A] origin-left rtl:origin-right z-50 pointer-events-none ${className}`}
    />
  );
}
