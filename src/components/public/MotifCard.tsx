import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { WeavingMotif } from '../../types/schema';
import { useLanguage } from '../../context/LanguageContext';
import { VerificationScopeBadge } from './VerificationScopeBadge';
import { EditorialMediaPlaceholder } from './EditorialMediaPlaceholder';
import { getFilePreviewUrl, resolveMediaFileId } from '../../utils/media';

interface MotifCardProps {
  motif: WeavingMotif;
}

export const MotifCard: React.FC<MotifCardProps> = ({ motif }) => {
  const { locale, t } = useLanguage();

  const trans =
    motif.translations?.find((tr) => tr.locale === locale) ||
    motif.translations?.find((tr) => tr.locale === 'id') ||
    motif.translations?.[0];

  const name = trans?.name || motif.slug;
  const description = trans?.visualDescription || trans?.philosophy || '';

  const photoItem = motif.media?.find((m) => !m.mediaType || m.mediaType === 'image');
  const primaryMediaId = resolveMediaFileId(photoItem);
  const imageUrl = primaryMediaId ? getFilePreviewUrl(primaryMediaId) : '';
  const altText =
    locale === 'en'
      ? photoItem?.altTextEn || photoItem?.altTextId || name
      : photoItem?.altTextId || photoItem?.altTextEn || name;

  return (
    <article className="group bg-[#FAF7F0] rounded-[2px] border border-[#DDD2BE] overflow-hidden hover:border-[#C2B195] hover:shadow-sm transition-all duration-300 flex flex-col">
      {/* 1. Authentic Textile Photograph or Editorial Placeholder */}
      <Link
        to={`/motifs/${motif.slug}`}
        className="block relative aspect-[4/3] w-full bg-[#FAF6EE] overflow-hidden border-b border-[#E5DCCB]"
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={altText}
            className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <EditorialMediaPlaceholder compact />
        )}
      </Link>

      {/* 2-6. Editorial Card Hierarchy */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-2.5">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#984323]">
            {t('Motif Tenun Pringgasela', 'Pringgasela Weaving Motif')}
          </span>

          <h3 className="font-serif text-xl font-bold text-[#23211E] group-hover:text-[#984323] transition-colors line-clamp-2 leading-snug">
            <Link to={`/motifs/${motif.slug}`}>{name}</Link>
          </h3>

          <p className="text-sm text-[#554E45] line-clamp-3 leading-relaxed">
            {description || t('Belum ada deskripsi terdokumentasi.', 'No documented description available.')}
          </p>

          <div className="pt-1">
            <VerificationScopeBadge sources={motif.sources} compact />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E5DCCB] flex items-center justify-between gap-3">
          <span className="text-xs text-[#6B6155] truncate">
            {motif.contributor?.name || t('Arsip Tenun Desa', 'Village Textile Archive')}
          </span>
          <Link
            to={`/motifs/${motif.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#984323] hover:text-[#7A331C] group/link transition-colors shrink-0"
          >
            <span>{t('Lihat Detail', 'View Details')}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </article>
  );
};
