import { ID, Query } from 'appwrite';
import { tablesDB } from '../appwrite/client';
import { APPWRITE_CONFIG } from '../appwrite/config';
import type {
  EntitySourceLink,
  GeographicScope,
  Locale,
  ResolvedSourceItem,
  SourceEntityType,
  SourceRecord,
  SourceType,
  VerificationStatus,
} from '../types/schema';

export const GEO_SCOPE_LABELS: Record<GeographicScope, { id: string; en: string; code: string }> = {
  pringgasela_selatan: {
    code: 'A',
    id: 'Terverifikasi di Pringgasela Selatan',
    en: 'Verified in Pringgasela Selatan',
  },
  pringgasela_general: {
    code: 'B',
    id: 'Terdokumentasi di Pringgasela Umum',
    en: 'Documented in General Pringgasela',
  },
  east_lombok_sasak: {
    code: 'C',
    id: 'Konteks Lombok Timur / Sasak',
    en: 'Broader East Lombok / Sasak Context',
  },
  oral_awaiting_verification: {
    code: 'D',
    id: 'Tutur Lisan Menunggu Verifikasi',
    en: 'Oral History Awaiting Verification',
  },
};

export const VERIFICATION_LABELS: Record<VerificationStatus, { id: string; en: string; tone: 'verified' | 'review' | 'custodian' | 'draft' }> = {
  verified: {
    id: 'VERIFIED - Terverifikasi Sumber',
    en: 'VERIFIED - Documentary / Academic Source',
    tone: 'verified',
  },
  needs_verification: {
    id: 'NEEDS_LOCAL_CONFIRMATION - Perlu Konfirmasi Lokal',
    en: 'NEEDS_LOCAL_CONFIRMATION - Field Verification Pending',
    tone: 'review',
  },
  custodian_confirmation_required: {
    id: 'NEEDS_LOCAL_CONFIRMATION - Konfirmasi Pemangku Adat',
    en: 'NEEDS_LOCAL_CONFIRMATION - Custodian Review Required',
    tone: 'custodian',
  },
  draft_oral: {
    id: 'ILLUSTRATIVE_OR_INCOMPLETE - Dokumentasi Belum Lengkap',
    en: 'ILLUSTRATIVE_OR_INCOMPLETE - Incomplete Field Record',
    tone: 'draft',
  },
};

export const SOURCE_TYPE_LABELS: Record<SourceType, { id: string; en: string }> = {
  official_profile: { id: 'Profil Resmi Desa Wisata', en: 'Official Tourism Profile' },
  academic_journal: { id: 'Jurnal Akademik', en: 'Academic Journal' },
  ministry_inventory: { id: 'Inventarisasi Kementerian', en: 'Ministry Cultural Inventory' },
  news_report: { id: 'Liputan Lembaga Adat / Berita', en: 'Indigenous Media / News Report' },
  university_outreach: { id: 'Pengabdian Perguruan Tinggi', en: 'University Outreach' },
  thesis: { id: 'Karya Ilmiah / Skripsi', en: 'Academic Thesis' },
  oral_history: { id: 'Tutur Lisan Komunitas', en: 'Community Oral History' },
};

export function getGeoScopeLabel(scope: GeographicScope, locale: Locale): string {
  return GEO_SCOPE_LABELS[scope]?.[locale] || scope;
}

export function getVerificationLabel(status: VerificationStatus, locale: Locale): string {
  return VERIFICATION_LABELS[status]?.[locale] || status;
}

export function getSourceTypeLabel(type: SourceType, locale: Locale): string {
  return SOURCE_TYPE_LABELS[type]?.[locale] || type;
}

export function getPrimarySourceScope(sources?: ResolvedSourceItem[]): GeographicScope | null {
  if (!sources || sources.length === 0) return null;
  if (sources.some((s) => s.geographicScope === 'pringgasela_selatan')) return 'pringgasela_selatan';
  return sources[0].geographicScope;
}

export function hasPendingVerification(sources?: ResolvedSourceItem[]): VerificationStatus | null {
  if (!sources || sources.length === 0) return null;
  const pending = sources.find((s) => s.verificationStatus !== 'verified');
  return pending ? pending.verificationStatus : 'verified';
}

export async function listCatalogSources(): Promise<SourceRecord[]> {
  try {
    const res = await tablesDB.listRows(APPWRITE_CONFIG.databaseId, 'sources', [
      Query.orderDesc('publicationYear'),
      Query.limit(100),
    ]);
    return res.rows as unknown as SourceRecord[];
  } catch {
    return [];
  }
}

export async function loadEntitySourceLinks(
  entityType: SourceEntityType,
  entityId: string
): Promise<EntitySourceLink[]> {
  try {
    const res = await tablesDB.listRows(APPWRITE_CONFIG.databaseId, 'entity_sources', [
      Query.equal('entityType', entityType),
      Query.equal('entityId', entityId),
      Query.orderAsc('sortOrder'),
      Query.limit(25),
    ]);
    return res.rows as unknown as EntitySourceLink[];
  } catch {
    return [];
  }
}

export async function loadBatchSourceSummary(
  entityType: SourceEntityType,
  entityIds: string[]
): Promise<Record<string, EntitySourceLink[]>> {
  const map: Record<string, EntitySourceLink[]> = {};
  if (entityIds.length === 0) return map;
  try {
    const res = await tablesDB.listRows(APPWRITE_CONFIG.databaseId, 'entity_sources', [
      Query.equal('entityType', entityType),
      Query.limit(200),
    ]);
    for (const row of res.rows as unknown as EntitySourceLink[]) {
      if (!entityIds.includes(row.entityId)) continue;
      if (!map[row.entityId]) map[row.entityId] = [];
      map[row.entityId].push(row);
    }
  } catch {
    // Gracefully degrade when source tables are not yet migrated
  }
  return map;
}

export interface EditableEntitySourceItem {
  sourceId: string;
  geographicScope: GeographicScope;
  verificationStatus: VerificationStatus;
  citationDetail: string;
  lastReviewedDate: string;
}

export async function syncEntitySources(
  entityType: SourceEntityType,
  entityId: string,
  items: EditableEntitySourceItem[]
): Promise<void> {
  try {
    const existing = await tablesDB.listRows(APPWRITE_CONFIG.databaseId, 'entity_sources', [
      Query.equal('entityType', entityType),
      Query.equal('entityId', entityId),
      Query.limit(50),
    ]);
    for (const row of existing.rows) {
      await tablesDB.deleteRow(APPWRITE_CONFIG.databaseId, 'entity_sources', row.$id);
    }
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (!item.sourceId) continue;
      await tablesDB.createRow(APPWRITE_CONFIG.databaseId, 'entity_sources', ID.unique(), {
        entityType,
        entityId,
        sourceId: item.sourceId,
        geographicScope: item.geographicScope,
        verificationStatus: item.verificationStatus,
        citationDetail: item.citationDetail.trim() || null,
        lastReviewedDate: item.lastReviewedDate.trim() || new Date().toISOString().slice(0, 10),
        sortOrder: i,
      });
    }
  } catch {
    // Allow entity save to succeed if source tables have not yet been migrated
  }
}

export async function deleteEntitySourceLinks(
  entityType: SourceEntityType,
  entityId: string
): Promise<void> {
  try {
    const res = await tablesDB.listRows(APPWRITE_CONFIG.databaseId, 'entity_sources', [
      Query.equal('entityType', entityType),
      Query.equal('entityId', entityId),
      Query.limit(50),
    ]);
    for (const row of res.rows) {
      await tablesDB.deleteRow(APPWRITE_CONFIG.databaseId, 'entity_sources', row.$id);
    }
  } catch {
    // Ignore when source tables do not exist
  }
}
