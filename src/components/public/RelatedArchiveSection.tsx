import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { publicApi } from '../../appwrite/publicApi';
import { pickTranslation } from '../../utils/i18n';

interface RelatedItemLink {
  id: string;
  to: string;
  title: string;
  tag: string;
}

interface RelatedArchiveSectionProps {
  mode: 'motif' | 'craft' | 'culture';
  currentId: string;
  primaryCraftId?: string | null;
  categoryId?: string | null;
}

export const RelatedArchiveSection: React.FC<RelatedArchiveSectionProps> = ({
  mode,
  currentId,
  primaryCraftId,
  categoryId,
}) => {
  const { locale, t } = useLanguage();
  const [links, setLinks] = useState<RelatedItemLink[]>([]);

  useEffect(() => {
    let active = true;

    const loadRelated = async () => {
      try {
        const collected: RelatedItemLink[] = [];

        if (mode === 'motif') {
          const [craftRes, motifRes] = await Promise.allSettled([
            publicApi.getCrafts({ limit: 10 }),
            publicApi.getMotifs({ limit: 10 }),
          ]);
          if (craftRes.status === 'fulfilled') {
            const crafts = craftRes.value.items || [];
            const matched = primaryCraftId
              ? crafts.filter((c) => c.$id === primaryCraftId)
              : crafts.slice(0, 2);
            for (const c of matched) {
              const tr = pickTranslation(c.translations, locale);
              collected.push({
                id: `craft-${c.$id}`,
                to: `/crafts/${c.slug}`,
                title: tr?.title || c.slug,
                tag: t('Kriya Terkait', 'Related Craft'),
              });
            }
          }
          if (motifRes.status === 'fulfilled') {
            for (const m of (motifRes.value.items || []).filter((x) => x.$id !== currentId).slice(0, 2)) {
              const tr = pickTranslation(m.translations, locale);
              collected.push({
                id: `motif-${m.$id}`,
                to: `/motifs/${m.slug}`,
                title: tr?.name || m.slug,
                tag: t('Motif Tenun', 'Weaving Motif'),
              });
            }
          }
        } else if (mode === 'craft') {
          const [motifRes, craftRes] = await Promise.allSettled([
            publicApi.getMotifs({ limit: 20 }),
            publicApi.getCrafts({ limit: 10 }),
          ]);
          if (motifRes.status === 'fulfilled') {
            const linkedMotifs = (motifRes.value.items || []).filter(
              (m) => m.primaryCraftId === currentId
            );
            for (const m of linkedMotifs.slice(0, 3)) {
              const tr = pickTranslation(m.translations, locale);
              collected.push({
                id: `motif-${m.$id}`,
                to: `/motifs/${m.slug}`,
                title: tr?.name || m.slug,
                tag: t('Motif Terkait', 'Related Motif'),
              });
            }
          }
          if (craftRes.status === 'fulfilled') {
            for (const c of (craftRes.value.items || []).filter((x) => x.$id !== currentId).slice(0, 2)) {
              const tr = pickTranslation(c.translations, locale);
              collected.push({
                id: `craft-${c.$id}`,
                to: `/crafts/${c.slug}`,
                title: tr?.title || c.slug,
                tag: t('Koleksi Kriya', 'Craft Collection'),
              });
            }
          }
        } else {
          const cultRes = await publicApi.getCultures({ limit: 20 });
          const others = (cultRes.items || []).filter((c) => c.$id !== currentId);
          const sorted = categoryId
            ? [
                ...others.filter((c) => c.categoryId === categoryId),
                ...others.filter((c) => c.categoryId !== categoryId),
              ]
            : others;
          for (const cu of sorted.slice(0, 3)) {
            const tr = pickTranslation(cu.translations, locale);
            collected.push({
              id: `cult-${cu.$id}`,
              to: `/cultures/${cu.slug}`,
              title: tr?.title || cu.slug,
              tag: t('Tradisi & Tempat', 'Tradition & Place'),
            });
          }
        }

        if (active) setLinks(collected.slice(0, 4));
      } catch {
        if (active) setLinks([]);
      }
    };

    loadRelated();
    return () => {
      active = false;
    };
  }, [mode, currentId, primaryCraftId, categoryId, locale]);

  if (links.length === 0) return null;

  return (
    <section
      aria-label={t('Koleksi & Arsip Terkait', 'Related Archive Collections')}
      className="pt-8 border-t border-sand-300 space-y-4"
    >
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary">
        <Layers className="w-4 h-4 text-terracotta" />
        <span>{t('Koleksi & Arsip Terkait', 'Related Collections')}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {links.map((item) => (
          <Link
            key={item.id}
            to={item.to}
            className="group p-4 rounded-xl bg-white border border-sand-200 hover:border-terracotta/50 transition-colors flex items-center justify-between gap-3 min-h-[56px]"
          >
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold text-terracotta block">
                {item.tag}
              </span>
              <span className="font-serif text-base font-medium text-charcoal group-hover:text-terracotta transition-colors">
                {item.title}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-sand-700 group-hover:text-terracotta group-hover:translate-x-0.5 transition-all shrink-0" />
          </Link>
        ))}
      </div>
    </section>
  );
};
