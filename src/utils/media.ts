import { APPWRITE_CONFIG } from '../appwrite/config';
import { ResolvedMediaItem } from '../types/schema';

export function resolveMediaFileId(item?: Partial<ResolvedMediaItem> | null): string {
  if (!item) return '';
  return item.fileId || item.mediaAssetId || '';
}

export function getFileViewUrl(fileId?: string | null): string {
  if (!fileId) return '';
  return `${APPWRITE_CONFIG.endpoint}/storage/buckets/${APPWRITE_CONFIG.storageBucketId}/files/${fileId}/view?project=${APPWRITE_CONFIG.projectId}`;
}

/**
 * Returns a direct view URL compatible with Appwrite Cloud Starter/Free tier
 * (Appwrite Starter blocks /preview image transformations with HTTP 403).
 */
export function getFilePreviewUrl(
  fileId?: string | null,
  _options: { width?: number; height?: number; quality?: number } = {}
): string {
  return getFileViewUrl(fileId);
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function getFallbackImage(type: 'profile' = 'profile'): string {
  if (type === 'profile') {
    const profileSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="#EFE7D8"/><circle cx="100" cy="78" r="36" fill="#C9B69C"/><path d="M44,172 C44,132 156,132 156,172" fill="#C9B69C"/></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(profileSvg)}`;
  }
  return '';
}
