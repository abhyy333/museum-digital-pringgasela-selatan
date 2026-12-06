import React from 'react';
import { BookOpen, ExternalLink, Compass, ShieldCheck, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type { ResolvedSourceItem } from '../../types/schema';
import {
  GEO_SCOPE_LABELS,
  getSourceTypeLabel,
  VERIFICATION_LABELS,
} from '../../utils/sourceHelpers';

interface SourceAttributionPanelProps {
  sources?: ResolvedSourceItem[];
  titleId?: string;
  titleEn?: string;
}

export const SourceAttributionPanel: React.FC<SourceAttributionPanelProps> = ({
  sources,
  titleId = 'Rujukan Sumber & Cakupan Verifikasi',
  titleEn = 'Source Attribution & Verification Scope',
}) => {
  const { locale } = useLanguage();
  if (!sources || sources.length === 0) return null;

  return (
    <section
      aria-label={locale === 'id' ? titleId : titleEn}
      className="mt-10 pt-8 border-t border-sand-300"
    >
      <div className="mb-5">
        <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-terracotta block mb-1">
          {locale === 'id' ? 'Integritas Arsip Budaya' : 'Archival Provenance'}
        </span>
        <h2 className="font-serif text-xl sm:text-2xl font-normal text-charcoal flex items-center gap-2.5">
          <BookOpen size={20} className="text-terracotta shrink-0" />
          <span>{locale === 'id' ? titleId : titleEn}</span>
        </h2>
      </div>

      <div className="space-y-4">
        {sources.map((src) => {
          const scope = GEO_SCOPE_LABELS[src.geographicScope];
          const verify = VERIFICATION_LABELS[src.verificationStatus];
          const isVerified = src.verificationStatus === 'verified';

          return (
            <article
              key={`${src.sourceId}-${src.sortOrder}`}
              className="p-4 sm:p-5 rounded-xl bg-white border border-sand-200 shadow-2xs space-y-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1 flex-1 min-w-[220px]">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
                    <span className="px-2 py-0.5 rounded bg-ivory-dark text-charcoal border border-sand-300 inline-flex items-center gap-1">
                      <Compass size={11} className="text-terracotta" />
                      [{scope?.code || '?'}] {scope ? scope[locale] : src.geographicScope}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded border inline-flex items-center gap-1 ${
                        isVerified
                          ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                          : 'bg-amber-50 text-amber-900 border-amber-200'
                      }`}
                    >
                      {isVerified ? <ShieldCheck size={11} /> : <AlertCircle size={11} />}
                      {verify ? verify[locale] : src.verificationStatus}
                    </span>
                    <span className="text-sand-700">
                      {getSourceTypeLabel(src.sourceType, locale)}
                    </span>
                  </div>

                  <h3 className="font-serif text-base font-medium text-charcoal leading-snug pt-1">
                    {src.title}
                  </h3>
                  <p className="text-xs text-sand-700">
                    {src.authorInstitution}
                    {src.publicationYear ? ` (${src.publicationYear})` : ''}
                  </p>
                </div>

                {src.sourceUrl && (
                  <a
                    href={src.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta hover:text-terracotta-dark border border-terracotta/30 rounded-lg px-3 py-2 bg-ivory/60 transition-colors shrink-0 min-h-[40px]"
                  >
                    <span>{locale === 'id' ? 'Buka Publikasi' : 'View Source'}</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>

              {(src.citationDetail || src.researchMethod || src.lastReviewedDate) && (
                <div className="pt-2 border-t border-sand-200/70 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-sand-700">
                  {src.citationDetail && (
                    <p>
                      <span className="font-semibold text-charcoal">
                        {locale === 'id' ? 'Sitasi: ' : 'Citation: '}
                      </span>
                      {src.citationDetail}
                    </p>
                  )}
                  {src.researchMethod && (
                    <p>
                      <span className="font-semibold text-charcoal">
                        {locale === 'id' ? 'Metode: ' : 'Method: '}
                      </span>
                      {src.researchMethod}
                    </p>
                  )}
                  {src.lastReviewedDate && (
                    <p className="sm:col-span-2 text-[11px] text-sand-700">
                      {locale === 'id' ? 'Ditinjau terakhir: ' : 'Last reviewed: '}
                      <span className="font-mono">{src.lastReviewedDate}</span>
                    </p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
