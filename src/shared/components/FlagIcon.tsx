import React from 'react';
import { Locale } from '../../core/types';

interface FlagIconProps {
  locale: Locale;
  className?: string;
}

export const FlagIcon: React.FC<FlagIconProps> = ({ locale, className = 'w-5 h-3.5' }) => {
  if (locale === 'pl') {
    return (
      <svg viewBox="0 0 24 16" className={`${className} rounded-[3px] shrink-0 shadow-sm`} aria-hidden="true">
        <rect width="24" height="8" y="0" fill="#FFFFFF" />
        <rect width="24" height="8" y="8" fill="#DC143C" />
      </svg>
    );
  }
  if (locale === 'nl') {
    return (
      <svg viewBox="0 0 24 16" className={`${className} rounded-[3px] shrink-0 shadow-sm`} aria-hidden="true">
        <rect width="24" height="5.34" y="0" fill="#AE1C28" />
        <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
        <rect width="24" height="5.34" y="10.66" fill="#21468B" />
      </svg>
    );
  }
  // EN (UK Union Jack)
  return (
    <svg viewBox="0 0 24 16" className={`${className} rounded-[3px] shrink-0 shadow-sm`} aria-hidden="true">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0 L24 16 M24 0 L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
      <path d="M0 0 L24 16 M24 0 L0 16" stroke="#C8102E" strokeWidth="1.4" />
      <path d="M12 0 V16 M0 8 H24" stroke="#FFFFFF" strokeWidth="5" />
      <path d="M12 0 V16 M0 8 H24" stroke="#C8102E" strokeWidth="2.8" />
    </svg>
  );
};
