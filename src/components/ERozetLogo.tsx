import React from 'react';

interface ERozetLogoProps {
  variant?: 'nav' | 'full';
  tone?: 'dark' | 'light';
  className?: string;
}

export const ERozetLogo: React.FC<ERozetLogoProps> = ({
  variant = 'full',
  tone = 'dark',
  className = '',
}) => {
  const primaryText = tone === 'light' ? 'text-[#FFFFFF]' : 'text-[#14243A]';
  const secondaryText = tone === 'light' ? 'text-[#F7F5F0]/80' : 'text-[#737B86]';

  if (variant === 'nav') {
    return (
      <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
        <svg
          width="26"
          height="26"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="1"
            y="1"
            width="30"
            height="30"
            rx="3"
            fill="#14243A"
            stroke="#C3A477"
            strokeOpacity="0.6"
            strokeWidth="1"
          />
          <path
            d="M10.5 9.2H22V11.4H13.3V15H20.8V17.1H13.3V20.8H22.2V23H10.5V9.2Z"
            fill="#C3A477"
          />
        </svg>
        <span className={`font-serif text-[1.2rem] font-semibold tracking-tight ${primaryText}`}>
          <span className="text-[#C3A477]">E</span>Rozet
        </span>
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3.5 ${className}`}>
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="4"
          fill={tone === 'light' ? 'rgba(255,255,255,0.06)' : '#14243A'}
          stroke="#C3A477"
          strokeOpacity="0.65"
          strokeWidth="1.2"
        />
        <path
          d="M13 11.5H27.5V14.2H16.5V18.6H26V21.2H16.5V25.8H27.8V28.5H13V11.5Z"
          fill="#C3A477"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span className={`font-serif text-2xl font-semibold tracking-tight ${primaryText}`}>
          <span className="text-[#C3A477]">E</span>Rozet
        </span>
        <span
          className={`mt-1 text-[10px] font-medium tracking-[0.26em] uppercase ${secondaryText}`}
        >
          EXECUTIVE SEARCH
        </span>
      </div>
    </div>
  );
};
