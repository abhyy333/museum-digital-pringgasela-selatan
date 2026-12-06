import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

interface EditorialMediaPlaceholderProps {
  compact?: boolean;
  className?: string;
}

/**
 * Editorial placeholder rendered whenever an archive entry does not yet have
 * a verified authentic photograph in Appwrite Storage (`museum-media`).
 * Intentionally avoids decorative textile patterns or fabricated motif codes.
 */
export const EditorialMediaPlaceholder: React.FC<EditorialMediaPlaceholderProps> = ({
  compact = false,
  className = '',
}) => {
  const { t } = useLanguage();
  const label = t('Dokumentasi sedang disiapkan', 'Documentation in preparation');

  return (
    <div
      role="img"
      aria-label={label}
      className={`relative w-full h-full bg-[#FAF6EE] flex flex-col items-center justify-center select-none overflow-hidden ${className}`}
    >
      {/* Subtle archival paper framing (non-motif editorial hairline) */}
      <div
        aria-hidden="true"
        className={`absolute ${compact ? 'inset-3' : 'inset-5'} border border-[#DFD4BF] pointer-events-none`}
      />
      <div
        aria-hidden="true"
        className={`absolute ${compact ? 'inset-4' : 'inset-6'} border border-[#EAE1CF]/80 pointer-events-none`}
      />

      {/* Minimal Museum Monogram & Factual Status */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <div
          aria-hidden="true"
          className={`${
            compact ? 'w-11 h-11 text-[11px]' : 'w-14 h-14 text-xs'
          } rounded-[2px] border border-[#CBBBA0] bg-[#F4EDE0] flex items-center justify-center font-serif font-semibold tracking-[0.22em] text-[#7A3820]`}
        >
          MPS
        </div>

        <div aria-hidden="true" className="w-8 h-px bg-[#D5C6AE] my-3" />

        <span
          className={`${
            compact ? 'text-[11px]' : 'text-xs'
          } font-sans font-medium tracking-[0.04em] text-[#6B6155]`}
        >
          {label}
        </span>
      </div>
    </div>
  );
};
