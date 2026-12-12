import React from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { SPRING_SNAPPY } from './MotionPrimitives.tsx';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'gold' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-[#10243A] text-white hover:bg-[#163B55] dark:bg-[#C6A36A] dark:text-[#10243A] dark:hover:bg-[#d5b57e]',
  gold: 'bg-[#C6A36A] text-[#10243A] hover:bg-[#d5b57e]',
  outline:
    'border border-slate-300 dark:border-slate-700 text-[#10243A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70',
  ghost: 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-9 px-3 text-xs rounded-lg',
  md: 'min-h-[42px] px-4 py-2 text-xs sm:text-sm rounded-lg',
  lg: 'min-h-[46px] px-6 py-3 text-sm rounded-lg',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={SPRING_SNAPPY}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-55 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
