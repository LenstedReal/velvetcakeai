'use client';
import React from 'react';

/**
 * Brand logo — never cropped.
 *  variant="mark" (default): square emblem (/velvet-cake-mark.jpg) + live text wordmark.
 *  variant="full": the complete poster artwork (/velvet-cake-logo.jpg), scaled to fit.
 * Both images keep their own aspect ratio (object-contain) and are never forced
 * into a box of a different shape.
 */
const MARK = { sm: 'h-8 w-8', md: 'h-11 w-11', lg: 'h-14 w-14', xl: 'h-20 w-20' };
const TEXT = { sm: 'text-sm', md: 'text-lg', lg: 'text-2xl', xl: 'text-3xl' };
const FULL = {
  sm: 'max-h-24',
  md: 'max-h-40',
  lg: 'max-h-64',
  xl: 'max-h-[min(52vh,520px)]',
};

export default function BrandLogo({ variant = 'mark', size = 'md', showText = true, className = '' }) {
  if (variant === 'full') {
    return (
      <img
        src="/velvet-cake-logo.jpg"
        alt="Velvet Cake AI by LenstedReal"
        width={794}
        height={1007}
        className={`${FULL[size] || FULL.md} h-auto w-auto max-w-full object-contain ${className}`}
      />
    );
  }
  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      <img
        src="/velvet-cake-mark.jpg"
        alt={showText ? '' : 'Velvet Cake AI'}
        width={720}
        height={720}
        className={`${MARK[size] || MARK.md} shrink-0 rounded-xl object-contain ring-1 ring-pink-500/30`}
      />
      {showText && (
        <span
          className={`${TEXT[size] || TEXT.md} font-extrabold tracking-wide whitespace-nowrap bg-gradient-to-r from-pink-300 via-rose-400 to-fuchsia-400 bg-clip-text text-transparent`}
        >
          VELVET CAKE AI
        </span>
      )}
    </span>
  );
}
