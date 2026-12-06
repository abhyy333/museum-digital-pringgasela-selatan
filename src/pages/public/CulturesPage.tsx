import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ShieldCheck, Filter } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { publicApi } from '../../appwrite/publicApi';
import { Category, Culture } from '../../types/schema';
import { CultureCard } from '../../components/public/CultureCard';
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

      {/* Search & Category Filter Bar */}
      <div className="bg-surface p-4 sm:p-6 rounded-2xl border border-border shadow-xs flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Cari tradisi, seni, atau tempat warisan...', 'Search tradition, art, or heritage site...')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-sand-50 focus:bg-surface focus:border-primary focus:outline-hidden text-sm min-h-[44px]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          <Filter className="w-4 h-4 text-muted shrink-0 mr-1 hidden sm:block" />
          <button
            type="button"
            onClick={() => handleSelectCategory('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-[40px] cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-primary text-surface shadow-xs'
                : 'bg-sand-100 text-text hover:bg-sand-200'
            }`}
          >
            {t('Semua Arsip', 'All Archives')}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.$id}
              type="button"
              onClick={() => handleSelectCategory(cat.$id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors min-h-[40px] cursor-pointer ${
                selectedCategory === cat.$id
                  ? 'bg-primary text-surface shadow-xs'
                  : 'bg-sand-100 text-text hover:bg-sand-200'
              }`}
            >
              {locale === 'en' ? cat.nameEn : cat.nameId}
            </button>
          ))}
        </div>
      </div>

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
