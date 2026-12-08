import React, { useState } from 'react';
import { ERozetLogo } from './ERozetLogo';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle = 'ERozet Executive Search',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#14243A] via-[#1B2F4B] to-[#20242B] text-[#F7F5F0] p-8 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ERozetLogo variant="footer" tone="light" />
        <p className="mt-4 text-xs tracking-[0.2em] uppercase text-[#C3A477] text-center">
          {fallbackTitle}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
