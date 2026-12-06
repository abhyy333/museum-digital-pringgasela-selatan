import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Craft } from '../../types/schema';
import { useLanguage } from '../../context/LanguageContext';
import { VerificationScopeBadge } from './VerificationScopeBadge';
import { EditorialMediaPlaceholder } from './EditorialMediaPlaceholder';
import { getFilePreviewUrl, resolveMediaFileId } from '../../utils/media';

interface CraftCardProps {
  craft: Craft;
}

export const CraftCard: React.FC<CraftCardProps> = ({ craft }) => {
  const { locale, t } = useLanguage();

  const trans =
    craft.translations?.find((tr) => tr.locale === locale) ||
    craft.translations?.find((tr) => tr.locale === 'id') ||
    craft.translations?.[0];

  const title = trans?.title || craft.slug;
  const summary = trans?.summary || trans?.technique || '';

  const photoItem = craft.media?.find((m) => !m.mediaType || m.mediaType === 'image');
  const primaryMediaId = resolveMediaFileId(photoItem);
  const imageUrl = primaryMediaId ? getFilePreviewUrl(primaryMediaId) : '';
  const altText =
    locale === 'en'
      ? photoItem?.altTextEn || photoItem?.altTextId || title
      : photoItem?.altTextId || photoItem?.altTextEn || title;

  const typeLabels: Record<string, { id: string; en: string }> = {
    tenun_gedogan: { id: 'Tenun Gedogan', en: 'Gedogan Handloom' },
    tenun_sesek: { id: 'Tenun Sesek', en: 'Sesek Weaving' },
    batik_sasambo: { id: 'Batik Sasambo', en: 'Sasambo Batik' },
    anyaman: { id: 'Kriya Kayu & Anyaman', en: 'Woodcraft & Basketry' },
    lainnya: { id: 'Karya Tekstil', en: 'Textile Craft' },
  };

  const typeLabel = typeLabels[craft.craftType] || typeLabels.tenun_gedogan;

  return (
    <article className="group bg-[#FAF7F0] rounded-[2px] border border-[#DDD2BE] overflow-hidden hover:border-[#C2B195] hover:shadow-sm transition-all duration-300 flex flex-col">
      {/* 1. Authentic Craft Photograph or Editorial Placeholder */}
      <Link
        to={`/crafts/${craft.slug}`}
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
            {t(typeLabel.id, typeLabel.en)}
          </span>

          <h3 className="font-serif text-xl font-bold text-[#23211E] group-hover:text-[#984323] transition-colors line-clamp-2 leading-snug">
            <Link to={`/crafts/${craft.slug}`}>{title}</Link>
          </h3>

          <p className="text-sm text-[#554E45] line-clamp-3 leading-relaxed">
            {summary || t('Karya kerajinan tradisional masyarakat Pringgasela Selatan.', 'Traditional craft heritage of South Pringgasela.')}
          </p>

          <div className="pt-1">
            <VerificationScopeBadge sources={craft.sources} compact />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E5DCCB] flex items-center justify-between gap-3">
          <span className="text-xs text-[#6B6155] truncate">
            {craft.contributor?.name || t('Sentra Pringgasela Selatan', 'South Pringgasela Artisans')}
          </span>
          <Link
            to={`/crafts/${craft.slug}`}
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
