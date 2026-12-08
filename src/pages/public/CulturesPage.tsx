import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { publicApi } from '../../appwrite/publicApi';
import { Category, Culture } from '../../types/schema';
import { CultureCard } from '../../components/public/CultureCard';
import { CollectionFilterBar } from '../../components/public/CollectionFilterBar';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorState } from '../../components/common/ErrorState';
import { EmptyState } from '../../components/common/EmptyState';
import { pickTranslation, useDocumentTitle } from '../../utils/i18n';

export const CulturesPage: React.FC = () => {
  const { locale, t } = useLanguage();
  useDocumentTitle(
    t(
      'Tradisi Adat, Seni & Tempat Warisan - Museum Digital Pringgasela Selatan',
      'Traditions, Arts & Heritage Places - South Pringgasela Digital Museum'
    )
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const [cultures, setCultures] = useState<Culture[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    () => searchParams.get('category') || 'all'
  );
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'all';
    setSelectedCategory(paramCat);
  }, [searchParams]);

  const fetchCultures = async () => {
    try {
      setLoading(true);
      setError(null);
      const [cultRes, catRes] = await Promise.all([
        publicApi.getCultures({ limit: 50 }),
        publicApi.getCategories('culture'),
      ]);
      setCultures(cultRes.items || []);
      setCategories(catRes.categories || []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat warisan budaya.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCultures();
  }, []);

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') next.delete('category');
    else next.set('category', catId);
    setSearchParams(next, { replace: true });
  };

  const filteredCultures = useMemo(() => {
    return cultures.filter((c) => {
      if (selectedCategory !== 'all' && c.categoryId !== selectedCategory) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const trans = pickTranslation(c.translations, locale);
      const titleMatch = trans?.title?.toLowerCase().includes(q) || false;
      const sumMatch = trans?.summary?.toLowerCase().includes(q) || false;
      const slugMatch = c.slug.toLowerCase().includes(q);
      return titleMatch || sumMatch || slugMatch;
    });
  }, [cultures, selectedCategory, searchQuery, locale]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-sand-200 text-xs font-semibold text-accent uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{t('Arsip Tradisi, Seni & Lanskap Desa', 'Traditions, Performing Arts & Places')}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-text">
          {t('Tradisi Adat, Seni & Tempat Warisan', 'Cultural Traditions, Arts & Heritage Places')}
        </h1>
        <p className="text-muted text-base leading-relaxed">
          {t(
            'Menghimpun dokumentasi tradisi masyarakat, seni pertunjukan dan religi, tutur adat, serta tempat warisan dan lanskap budaya di Desa Pringgasela Selatan.',
            'Archiving community traditions, performing and religious arts, customary heritage, and documented cultural landscapes in Desa Pringgasela Selatan.'
          )}
        </p>
      </div>

      {/* Search & Wrapping Category Filters */}
      <CollectionFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={t('Cari tradisi, seni, atau tempat warisan...', 'Search tradition, art, or heritage site...')}
        filterLabel={t('Kategori', 'Categories')}
        selectedId={selectedCategory}
        onSelect={handleSelectCategory}
        items={[
          { id: 'all', label: t('Semua Kategori', 'All Categories') },
          ...categories.map((cat) => ({
            id: cat.$id,
            label: locale === 'en' ? cat.nameEn : cat.nameId,
          })),
        ]}
      />

      {/* Grid */}
      {loading ? (
        <LoadingSpinner message={t('Menghimpun arsip tradisi...', 'Loading traditions...')} size="lg" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchCultures} />
      ) : filteredCultures.length > 0 ? (
        <div className="space-y-6">
          <p className="text-xs uppercase tracking-wider text-muted font-medium">
            {t(`Menampilkan ${filteredCultures.length} arsip budaya & tempat`, `Displaying ${filteredCultures.length} cultural & heritage entries`)}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCultures.map((cult) => (
              <CultureCard key={cult.$id} culture={cult} />
            ))}
          </div>
        </div>
      ) : (
        <EmptyState
          title={t('Tradisi Tidak Ditemukan', 'No Cultural Entries Found')}
          message={t('Tidak ada data tradisi atau tempat warisan yang cocok.', 'No cultural entries or heritage places matched your query.')}
          actionText={t('Reset Filter', 'Reset Filters')}
          onAction={() => {
            setSearchQuery('');
            handleSelectCategory('all');
          }}
        />
      )}

    </div>
  );
};
