import React from 'react';
import { ShieldCheck, Compass, Clock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type { ResolvedSourceItem } from '../../types/schema';
import { GEO_SCOPE_LABELS, VERIFICATION_LABELS, getPrimarySourceScope, hasPendingVerification } from '../../utils/sourceHelpers';

interface VerificationScopeBadgeProps {
  sources?: ResolvedSourceItem[];
  compact?: boolean;
}

export const VerificationScopeBadge: React.FC<VerificationScopeBadgeProps> = ({
  sources,
  compact = false,
}) => {
  const { locale } = useLanguage();
  if (!sources || sources.length === 0) return null;

  const primaryScope = getPrimarySourceScope(sources);
  const verifyState = hasPendingVerification(sources);
  const scopeMeta = primaryScope ? GEO_SCOPE_LABELS[primaryScope] : null;
  const verifyMeta = verifyState ? VERIFICATION_LABELS[verifyState] : null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {scopeMeta && (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-charcoal bg-ivory-dark border border-sand-300 px-2.5 py-1 rounded-md">
          <Compass size={12} className="text-terracotta shrink-0" />
          <span>
            [{scopeMeta.code}] {compact ? (scopeMeta.code === 'A' ? 'Pringgasela Selatan' : scopeMeta[locale]) : scopeMeta[locale]}
          </span>
        </span>
      )}
      {!compact && verifyMeta && (
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-md border ${
            verifyMeta.tone === 'verified'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
              : verifyMeta.tone === 'custodian' || verifyMeta.tone === 'draft'
              ? 'bg-amber-50 text-amber-900 border-amber-200'
              : 'bg-sand-100 text-charcoal border-sand-300'
          }`}
        >
          {verifyMeta.tone === 'verified' ? (
            <ShieldCheck size={12} className="text-emerald-700 shrink-0" />
          ) : (
            <Clock size={12} className="text-amber-700 shrink-0" />
          )}
          <span>{verifyMeta[locale]}</span>
        </span>
      )}
    </div>
  );
};
