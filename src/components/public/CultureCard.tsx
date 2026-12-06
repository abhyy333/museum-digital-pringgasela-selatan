import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Culture } from '../../types/schema';
import { useLanguage } from '../../context/LanguageContext';
import { VerificationScopeBadge } from './VerificationScopeBadge';
import { EditorialMediaPlaceholder } from './EditorialMediaPlaceholder';
import { getFilePreviewUrl, resolveMediaFileId } from '../../utils/media';

interface CultureCardProps {
  culture: Culture;
}

export const CultureCard: React.FC<CultureCardProps> = ({ culture }) => {
  const { locale, t } = useLanguage();

  const trans =
    culture.translations?.find((tr) => tr.locale === locale) ||
    culture.translations?.find((tr) => tr.locale === 'id') ||
    culture.translations?.[0];

  const title = trans?.title || culture.slug;
  const summary = trans?.summary || trans?.description || '';

  const photoItem = culture.media?.find((m) => !m.mediaType || m.mediaType === 'image');
  const primaryMediaId = resolveMediaFileId(photoItem);
  const imageUrl = primaryMediaId ? getFilePreviewUrl(primaryMediaId) : '';
  const altText =
    locale === 'en'
      ? photoItem?.altTextEn || photoItem?.altTextId || title
      : photoItem?.altTextId || photoItem?.altTextEn || title;

  const isHeritagePlace = culture.categoryId === 'p62-cat-tempat-warisan';
  const categoryLabel = isHeritagePlace
    ? { id: 'Tempat & Lanskap Warisan', en: 'Heritage Place & Landscape' }
    : culture.categoryId === 'p62-cat-seni-pertunjukan'
      ? { id: 'Seni Pertunjukan & Musik', en: 'Performing Arts & Music' }
      : {
          rutin_mingguan: { id: 'Tradisi Rutin Mingguan', en: 'Weekly Tradition' },
          tahunan: { id: 'Perayaan Tahunan', en: 'Annual Celebration' },
          siklus_hidup: { id: 'Upacara Daur Hidup', en: 'Life-Cycle Ceremony' },
          insidental: { id: 'Tradisi & Adat Lokal', en: 'Local Tradition & Custom' },
        }[culture.periodicity] || { id: 'Tradisi Budaya', en: 'Cultural Heritage' };

  return (
    <article className="group bg-[#FAF7F0] rounded-[2px] border border-[#DDD2BE] overflow-hidden hover:border-[#C2B195] hover:shadow-sm transition-all duration-300 flex flex-col">
      {/* 1. Authentic Photograph or Editorial Placeholder */}
      <Link
        to={`/cultures/${culture.slug}`}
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
          <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#243A4A]">
            {t(categoryLabel.id, categoryLabel.en)}
          </span>

          <h3 className="font-serif text-xl font-bold text-[#23211E] group-hover:text-[#984323] transition-colors line-clamp-2 leading-snug">
            <Link to={`/cultures/${culture.slug}`}>{title}</Link>
          </h3>

          <p className="text-sm text-[#554E45] line-clamp-3 leading-relaxed">
            {summary || t('Tradisi dan lanskap budaya masyarakat Pringgasela Selatan.', 'Cultural tradition and landscape of South Pringgasela.')}
          </p>

          <div className="pt-1">
            <VerificationScopeBadge sources={culture.sources} compact />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E5DCCB] flex items-center justify-between gap-3">
          <span className="text-xs text-[#6B6155] truncate">
            {isHeritagePlace
              ? t('Kewilayahan Desa', 'Village Geography')
              : t('Warisan Takbenda', 'Intangible Heritage')}
          </span>
          <Link
            to={`/cultures/${culture.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#243A4A] hover:text-[#984323] group/link transition-colors shrink-0"
          >
            <span>{t('Lihat Detail', 'View Details')}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </article>
  );
};
