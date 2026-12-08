import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { publicApi } from '../../appwrite/publicApi';
import { Craft } from '../../types/schema';
import { CraftCard } from '../../components/public/CraftCard';
import { CollectionFilterBar } from '../../components/public/CollectionFilterBar';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorState } from '../../components/common/ErrorState';
import { EmptyState } from '../../components/common/EmptyState';
import { pickTranslation, useDocumentTitle } from '../../utils/i18n';

export const CraftsPage: React.FC = () => {
  const { locale, t } = useLanguage();
  useDocumentTitle(
    t(
      'Katalog Kerajinan & Tenun — Museum Digital Pringgasela Selatan',
      'Crafts & Traditional Weaving — South Pringgasela Digital Museum'
    )
  );
  const [searchParams] = useSearchParams();
  const [crafts, setCrafts] = useState<Craft[]>([]);
  const [selectedType, setSelectedType] = useState<string>(() => searchParams.get('craftType') || 'all');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCrafts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await publicApi.getCrafts({ limit: 50 });
      setCrafts(res.items || []);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat katalog kerajinan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrafts();
  }, []);

  const craftTypes: Array<{ key: string; labelId: string; labelEn: string }> = [
    { key: 'all', labelId: 'Semua Tekstil & Kriya', labelEn: 'All Textiles & Crafts' },
    { key: 'tenun_gedogan', labelId: 'Tenun Gedogan', labelEn: 'Gedogan Handloom' },
    { key: 'tenun_sesek', labelId: 'Tenun Sesek', labelEn: 'Sesek Weaving' },
    { key: 'batik_sasambo', labelId: 'Batik Sasambo', labelEn: 'Sasambo Batik' },
    { key: 'anyaman', labelId: 'Anyaman & Kriya', labelEn: 'Handicrafts' },
    { key: 'lainnya', labelId: 'Kriya Kayu & Lainnya', labelEn: 'Wood & Other Crafts' },
  ];

  const filteredCrafts = useMemo(() => {
    return crafts.filter((craft) => {
      if (selectedType !== 'all' && craft.craftType !== selectedType) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();

      const trans = pickTranslation(craft.translations, locale);

      const titleMatch = trans?.title?.toLowerCase().includes(q) || false;
      const sumMatch = trans?.summary?.toLowerCase().includes(q) || false;
      const slugMatch = craft.slug.toLowerCase().includes(q);

      return titleMatch || sumMatch || slugMatch;
    });
  }, [crafts, selectedType, searchQuery, locale]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-sand-200 text-xs font-semibold text-secondary uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t('Koleksi Tekstil & Kriya Sasak', 'Sasak Textiles & Craft Collection')}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-text">
          {t('Katalog Kerajinan & Tenun Tradisional', 'Crafts & Traditional Weaving Catalog')}
        </h1>
        <p className="text-muted text-base leading-relaxed">
          {t(
            'Eksplorasi karya tekstil autentik Pringgasela Selatan: Tenun gedogan benang serat kapas alami hingga Batik Sasambo khas Lombok Timur.',
            'Explore authentic textile heritage from South Pringgasela: handloom backstrap weaving with organic plant dyes to distinctive Sasambo batik.'
          )}
        </p>
      </div>

      {/* Search and Wrapping Type Filters */}
      <CollectionFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={t('Cari nama tenun, teknik, bahan...', 'Search craft title, technique...')}
        filterLabel={t('Jenis Kriya', 'Craft Type')}
        selectedId={selectedType}
        onSelect={setSelectedType}
        items={craftTypes.map((type) => ({
          id: type.key,
          label: t(type.labelId, type.labelEn),
        }))}
      />

      {/* Grid */}
      {loading ? (
        <LoadingSpinner message={t('Memuat katalog kriya...', 'Loading craft catalog...')} size="lg" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchCrafts} />
      ) : filteredCrafts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCrafts.map((craft) => (
            <CraftCard key={craft.$id} craft={craft} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={t('Karya Tidak Ditemukan', 'No Crafts Found')}
          message={t('Tidak ada kerajinan yang sesuai dengan filter saat ini.', 'No crafts matched your filter.')}
          actionText={t('Tampilkan Semua', 'Show All')}
          onAction={() => {
            setSearchQuery('');
            setSelectedType('all');
          }}
        />
      )}

    </div>
  );
};
