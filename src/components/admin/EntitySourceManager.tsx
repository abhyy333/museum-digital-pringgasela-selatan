import React, { useEffect, useState } from 'react';
import { ID } from 'appwrite';
import { BookOpen, Plus, Trash2, ShieldCheck, AlertTriangle } from 'lucide-react';
import { tablesDB } from '../../appwrite/client';
import { APPWRITE_CONFIG } from '../../appwrite/config';
import { useLanguage } from '../../context/LanguageContext';
import type {
  GeographicScope,
  SourceRecord,
  SourceType,
  VerificationStatus,
} from '../../types/schema';
import {
  EditableEntitySourceItem,
  GEO_SCOPE_LABELS,
  SOURCE_TYPE_LABELS,
  VERIFICATION_LABELS,
  listCatalogSources,
} from '../../utils/sourceHelpers';
import { slugifyInput } from '../../utils/cmsHelpers';

interface EntitySourceManagerProps {
  items: EditableEntitySourceItem[];
  onChange: (next: EditableEntitySourceItem[]) => void;
}

const SCOPES: GeographicScope[] = [
  'pringgasela_selatan',
  'pringgasela_general',
  'east_lombok_sasak',
  'oral_awaiting_verification',
];

const VERIFICATIONS: VerificationStatus[] = [
  'verified',
  'needs_verification',
  'custodian_confirmation_required',
  'draft_oral',
];

const SOURCE_TYPES: SourceType[] = [
  'official_profile',
  'academic_journal',
  'ministry_inventory',
  'news_report',
  'university_outreach',
  'thesis',
  'oral_history',
];

export const EntitySourceManager: React.FC<EntitySourceManagerProps> = ({ items, onChange }) => {
  const { locale } = useLanguage();
  const [catalog, setCatalog] = useState<SourceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSourceId, setSelectedSourceId] = useState('');
  const [showNewSourceForm, setShowNewSourceForm] = useState(false);
  const [savingSource, setSavingSource] = useState(false);
  const [sourceErr, setSourceErr] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newYear, setNewYear] = useState(String(new Date().getFullYear()));
  const [newUrl, setNewUrl] = useState('');
  const [newType, setNewType] = useState<SourceType>('oral_history');
  const [newScope, setNewScope] = useState<GeographicScope>('oral_awaiting_verification');
  const [newMethod, setNewMethod] = useState('');

  useEffect(() => {
    let active = true;
    listCatalogSources()
      .then((list) => {
        if (!active) return;
        setCatalog(list);
        if (list.length > 0) setSelectedSourceId(list[0].$id);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const catalogById = new Map(catalog.map((s) => [s.$id, s]));

  const handleAttach = () => {
    if (!selectedSourceId) return;
    if (items.some((item) => item.sourceId === selectedSourceId)) return;
    const src = catalogById.get(selectedSourceId);
    const defaultScope = src?.defaultGeoScope || 'pringgasela_selatan';
    const defaultVerify: VerificationStatus =
      defaultScope === 'oral_awaiting_verification' ? 'draft_oral' : 'verified';
    onChange([
      ...items,
      {
        sourceId: selectedSourceId,
        geographicScope: defaultScope,
        verificationStatus: defaultVerify,
        citationDetail: '',
        lastReviewedDate: new Date().toISOString().slice(0, 10),
      },
    ]);
  };

  const handleUpdateItem = (index: number, patch: Partial<EditableEntitySourceItem>) => {
    const next = items.map((item, idx) => (idx === index ? { ...item, ...patch } : item));
    onChange(next);
  };

  const handleRemoveItem = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index));
  };

  const handleCreateSource = async () => {
    if (!newTitle.trim() || !newAuthor.trim()) {
      setSourceErr(locale === 'id' ? 'Judul sumber dan penulis/lembaga wajib diisi.' : 'Source title and author/institution are required.');
      return;
    }
    setSavingSource(true);
    setSourceErr(null);
    try {
      const slug = `${slugifyInput(newTitle).slice(0, 64) || 'sumber'}-${Date.now().toString(36)}`;
      const parsedYear = newYear.trim() ? Number(newYear) : null;
      const created = (await tablesDB.createRow(APPWRITE_CONFIG.databaseId, 'sources', ID.unique(), {
        slug,
        title: newTitle.trim().slice(0, 255),
        authorInstitution: newAuthor.trim().slice(0, 255),
        publicationYear: parsedYear && !Number.isNaN(parsedYear) ? parsedYear : null,
        sourceUrl: newUrl.trim() || null,
        sourceType: newType,
        defaultGeoScope: newScope,
        researchMethod: newMethod.trim() || null,
        notesId: null,
        notesEn: null,
      })) as unknown as SourceRecord;

      const updatedCatalog = [created, ...catalog];
      setCatalog(updatedCatalog);
      setSelectedSourceId(created.$id);
      onChange([
        ...items,
        {
          sourceId: created.$id,
          geographicScope: newScope,
          verificationStatus: newScope === 'oral_awaiting_verification' ? 'draft_oral' : 'needs_verification',
          citationDetail: '',
          lastReviewedDate: new Date().toISOString().slice(0, 10),
        },
      ]);
      setNewTitle('');
      setNewAuthor('');
      setNewUrl('');
      setNewMethod('');
      setShowNewSourceForm(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat sumber';
      setSourceErr(msg);
    } finally {
      setSavingSource(false);
    }
  };

  const hasUnverified = items.some((i) => i.verificationStatus !== 'verified');

  return (
    <div className="border-t border-sand-200 pt-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-charcoal flex items-center gap-2">
            <BookOpen size={15} className="text-terracotta" />
            {locale === 'id' ? 'Atribusi Sumber & Verifikasi Lapangan' : 'Source Attribution & Field Verification'}
          </h3>
          <p className="text-xs text-sand-700 mt-0.5">
            {locale === 'id'
              ? 'Setiap entri publik wajib mencantumkan rujukan sumber serta cakupan geografis (A-D).'
              : 'Every published entry must attach documented references and geographic scope (A-D).'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewSourceForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta hover:text-terracotta-dark border border-terracotta/30 rounded-lg px-3 py-2 bg-white transition-colors min-h-[40px] cursor-pointer"
        >
          <Plus size={14} />
          {showNewSourceForm
            ? locale === 'id'
              ? 'Tutup Form Sumber Baru'
              : 'Close New Source Form'
            : locale === 'id'
              ? 'Tambah Sumber Baru'
              : 'Add New Source'}
        </button>
      </div>

      {hasUnverified && (
        <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
          <AlertTriangle size={15} className="shrink-0 mt-0.5 text-amber-700" />
          <span>
            {locale === 'id'
              ? 'Sebagian rujukan masih berstatus perlu verifikasi / konfirmasi tokoh adat. Simpan entri sebagai draft atau in_review sebelum dipublikasikan.'
              : 'One or more attached sources await field or custodian confirmation. Keep entry status as draft or in_review until verified.'}
          </span>
        </div>
      )}

      {showNewSourceForm && (
        <div className="mb-4 p-4 rounded-xl bg-ivory-dark/60 border border-sand-300 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-charcoal">
            {locale === 'id' ? 'Daftarkan Sumber Referensi Baru' : 'Register New Source Reference'}
          </p>
          {sourceErr && <p className="text-xs text-red-700">{sourceErr}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-charcoal mb-1">
                {locale === 'id' ? 'Judul Publikasi / Wawancara *' : 'Title / Interview Subject *'}
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-sand-300 rounded-lg"
                placeholder="Mis. Wawancara Tokoh Adat Dusun Gubuk Lauk"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-charcoal mb-1">
                {locale === 'id' ? 'Penulis / Lembaga / Narasumber *' : 'Author / Institution / Informant *'}
              </label>
              <input
                type="text"
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-sand-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-charcoal mb-1">
                {locale === 'id' ? 'Jenis Sumber' : 'Source Type'}
              </label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as SourceType)}
                className="w-full px-3 py-2 text-xs bg-white border border-sand-300 rounded-lg"
              >
                {SOURCE_TYPES.map((st) => (
                  <option key={st} value={st}>
                    {SOURCE_TYPE_LABELS[st][locale]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-charcoal mb-1">
                {locale === 'id' ? 'Cakupan Geografis Default' : 'Default Geographic Scope'}
              </label>
              <select
                value={newScope}
                onChange={(e) => setNewScope(e.target.value as GeographicScope)}
                className="w-full px-3 py-2 text-xs bg-white border border-sand-300 rounded-lg"
              >
                {SCOPES.map((sc) => (
                  <option key={sc} value={sc}>
                    [{GEO_SCOPE_LABELS[sc].code}] {GEO_SCOPE_LABELS[sc][locale]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-charcoal mb-1">
                {locale === 'id' ? 'Tahun' : 'Year'}
              </label>
              <input
                type="number"
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-sand-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-charcoal mb-1">
                URL (Opsional)
              </label>
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-sand-300 rounded-lg"
                placeholder="https://..."
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-charcoal mb-1">
              {locale === 'id' ? 'Metode Pengumpulan Data' : 'Research Method'}
            </label>
            <input
              type="text"
              value={newMethod}
              onChange={(e) => setNewMethod(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-sand-300 rounded-lg"
              placeholder={locale === 'id' ? 'Observasi lapangan, wawancara mendalam...' : 'Field observation, semi-structured interview...'}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleCreateSource}
              disabled={savingSource}
              className="px-4 py-2 text-xs font-medium bg-charcoal text-ivory rounded-lg hover:bg-charcoal-light transition-colors min-h-[40px] cursor-pointer disabled:opacity-50"
            >
              {savingSource ? '...' : locale === 'id' ? 'Simpan Sumber ke Katalog' : 'Save Source to Catalog'}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <select
          aria-label={locale === 'id' ? 'Pilih sumber referensi' : 'Select reference source'}
          value={selectedSourceId}
          onChange={(e) => setSelectedSourceId(e.target.value)}
          disabled={loading || catalog.length === 0}
          className="flex-1 px-3 py-2 text-xs bg-white border border-sand-300 rounded-lg min-h-[42px]"
        >
          {catalog.length === 0 ? (
            <option value="">
              {loading
                ? locale === 'id'
                  ? 'Memuat katalog sumber...'
                  : 'Loading sources catalog...'
                : locale === 'id'
                  ? 'Tabel sumber belum tersedia atau kosong'
                  : 'Sources table not migrated or empty'}
            </option>
          ) : (
            catalog.map((s) => (
              <option key={s.$id} value={s.$id}>
                [{s.publicationYear || 'n.d.'}] {s.title} ({s.authorInstitution})
              </option>
            ))
          )}
        </select>
        <button
          type="button"
          onClick={handleAttach}
          disabled={!selectedSourceId}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium bg-terracotta text-ivory rounded-lg hover:bg-terracotta-dark transition-colors min-h-[42px] cursor-pointer disabled:opacity-40"
        >
          <Plus size={14} />
          {locale === 'id' ? 'Tautkan Sumber' : 'Attach Source'}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="p-4 rounded-xl border border-dashed border-sand-300 text-xs text-sand-700 text-center">
          {locale === 'id'
            ? 'Belum ada sumber tertaut. Tambahkan minimal satu sumber sebelum menaikkan status ke peninjauan atau terbit.'
            : 'No sources attached yet. Attach at least one reference before submitting for review or publishing.'}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => {
            const meta = catalogById.get(item.sourceId);
            return (
              <div key={`${item.sourceId}-${idx}`} className="p-3.5 rounded-xl bg-ivory-dark/40 border border-sand-200 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-charcoal flex items-center gap-1.5">
                      <ShieldCheck size={14} className="text-emerald-700 shrink-0" />
                      <span>{meta ? meta.title : item.sourceId}</span>
                    </p>
                    {meta && (
                      <p className="text-[11px] text-sand-700 mt-0.5">
                        {meta.authorInstitution} ({meta.publicationYear || 'n.d.'})
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    aria-label={locale === 'id' ? 'Lepas tautan sumber' : 'Remove source link'}
                    className="p-2 text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-charcoal mb-1">
                      {locale === 'id' ? 'Cakupan Geografis (A-D)' : 'Geographic Scope (A-D)'}
                    </label>
                    <select
                      value={item.geographicScope}
                      onChange={(e) => handleUpdateItem(idx, { geographicScope: e.target.value as GeographicScope })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-sand-300 rounded-lg"
                    >
                      {SCOPES.map((sc) => (
                        <option key={sc} value={sc}>
                          [{GEO_SCOPE_LABELS[sc].code}] {GEO_SCOPE_LABELS[sc][locale]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-charcoal mb-1">
                      {locale === 'id' ? 'Status Verifikasi' : 'Verification Status'}
                    </label>
                    <select
                      value={item.verificationStatus}
                      onChange={(e) => handleUpdateItem(idx, { verificationStatus: e.target.value as VerificationStatus })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-sand-300 rounded-lg"
                    >
                      {VERIFICATIONS.map((vs) => (
                        <option key={vs} value={vs}>
                          {VERIFICATION_LABELS[vs][locale]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-charcoal mb-1">
                      {locale === 'id' ? 'Detail Sitasi / Halaman / Informan' : 'Citation Detail / Page / Informant'}
                    </label>
                    <input
                      type="text"
                      value={item.citationDetail}
                      onChange={(e) => handleUpdateItem(idx, { citationDetail: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-sand-300 rounded-lg"
                      placeholder="hlm. 875-885 / wawancara tokoh adat"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-charcoal mb-1">
                      {locale === 'id' ? 'Tanggal Tinjau Terakhir' : 'Last Reviewed Date'}
                    </label>
                    <input
                      type="date"
                      value={item.lastReviewedDate}
                      onChange={(e) => handleUpdateItem(idx, { lastReviewedDate: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-sand-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
