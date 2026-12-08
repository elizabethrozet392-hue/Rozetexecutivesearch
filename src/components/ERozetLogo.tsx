import React from 'react';

export const OFFICIAL_LOGOS = {
  lightBg: '/assets/aistudio/ERozet_Executive_Search_Logo_907985d6.png',
  darkBg: '/assets/aistudio/ERozet_Executive_Search_Logo__1__f806ac9a.png',
} as const;

interface ERozetLogoProps {
  variant?: 'nav' | 'hero' | 'footer' | 'admin' | 'loader';
  tone?: 'dark' | 'light';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ERozetLogoProps['variant']>, string> = {
  nav: 'h-9 sm:h-10 md:h-11 w-auto max-w-[170px] sm:max-w-[200px]',
  hero: 'h-14 sm:h-16 md:h-[76px] w-auto max-w-[280px] sm:max-w-[340px]',
  footer: 'h-12 md:h-14 w-auto max-w-[220px]',
  admin: 'h-10 md:h-12 w-auto max-w-[210px]',
  loader: 'h-16 md:h-20 w-auto max-w-[280px]',
};

export const ERozetLogo: React.FC<ERozetLogoProps> = ({
  variant = 'nav',
  tone = 'dark',
  className = '',
}) => {
  const src = tone === 'light' ? OFFICIAL_LOGOS.darkBg : OFFICIAL_LOGOS.lightBg;

  return (
    <img
      src={src}
      alt="ERozet Executive Search"
      draggable={false}
      className={`block object-contain select-none ${SIZE_CLASSES[variant]} ${className}`}
    />
  );
};
