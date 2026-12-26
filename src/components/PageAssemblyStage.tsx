'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

type PageAssemblyStageProps = {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
};

const assemblyEase = [0.16, 1, 0.3, 1] as [number, number, number, number];

export default function PageAssemblyStage({ children, header, footer }: PageAssemblyStageProps) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  // The home page has its own fixed navigation and scroll-driven stage.
  if (pathname === '/voyage' || pathname === '/') return <main>{children}</main>;

  if (pathname === '/ai-check') {
    return <>{header}<main className="ww-pages flex-grow">{children}</main>{footer}</>;
  }

  const content = reduceMotion ? (
    <main className="flex-grow">{children}</main>
  ) : (
    <AnimatePresence mode="wait" initial={false}>
      <motion.main
        key={pathname}
        className="flex-grow"
        initial={{ opacity: 0.92, scale: 0.992, filter: 'blur(8px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, scale: 0.99, filter: 'blur(10px)' }}
        transition={{ duration: 0.28, ease: assemblyEase }}
      >
        {children}
      </motion.main>
    </AnimatePresence>
  );
  return (
    <>
      {header}
      {content}
      {footer}
    </>
  );
}
