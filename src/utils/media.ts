import { APPWRITE_CONFIG } from '../appwrite/config';
import { ResolvedMediaItem } from '../types/schema';

export interface FallbackVisualContext {
  id?: string;
  slug?: string;
  title?: string;
  subType?: string;
  codeName?: string;
}

interface ArchivePalette {
  bg: string;
  surface: string;
  primary: string;
  secondary: string;
  accent: string;
  ink: string;
}

const ARCHIVE_PALETTES: ArchivePalette[] = [
  { bg: '#F4EBE1', surface: '#FAF5EE', primary: '#984323', secondary: '#243A4A', accent: '#C68B3C', ink: '#3B281E' },
  { bg: '#EBF0F3', surface: '#F6F9FB', primary: '#243A4A', secondary: '#8E4124', accent: '#5D8096', ink: '#1D2D38' },
  { bg: '#F7F1E1', surface: '#FCF9F0', primary: '#9E6B1E', secondary: '#3B4D36', accent: '#7E3524', ink: '#423015' },
  { bg: '#ECF2EC', surface: '#F6FAF6', primary: '#2F573B', secondary: '#984323', accent: '#7C9A6D', ink: '#1F3625' },
  { bg: '#F5EAEC', surface: '#FBF5F6', primary: '#7A2835', secondary: '#2E3B4E', accent: '#C28258', ink: '#3C161D' },
  { bg: '#F2ECE4', surface: '#FAF6F1', primary: '#694327', secondary: '#3B5854', accent: '#B8844A', ink: '#362314' },
  { bg: '#F1ECF3', surface: '#FAF6FB', primary: '#573352', secondary: '#8E4926', accent: '#A68846', ink: '#311D2F' },
  { bg: '#EBF2F1', surface: '#F5FAF9', primary: '#2D5552', secondary: '#964729', accent: '#B4914A', ink: '#1C3533' },
];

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

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderMotifArtwork(seed: string, h: number, p: ArchivePalette): string {
  const key = seed.toLowerCase();
  let variant = h % 8;
  if (key.includes('subahnale') || key.includes('bintang')) variant = 0;
  else if (key.includes('sundawa') || key.includes('garis')) variant = 1;
  else if (key.includes('pucuk') || key.includes('rebung') || key.includes('tunggul')) variant = 2;
  else if (key.includes('kembang') || key.includes('puspa') || key.includes('sari')) variant = 3;
  else if (key.includes('bayanan') || key.includes('genep') || key.includes('poposan')) variant = 4;
  else if (key.includes('kangkung') || key.includes('abayan') || key.includes('tapak')) variant = 5;
  else if (key.includes('beler') || key.includes('lembain')) variant = 6;
  else if (key.includes('keris') || key.includes('gunung')) variant = 7;

  const angle = ((h >>> 5) % 4) * 15;
  switch (variant) {
    case 0:
      return `
        <pattern id="pat" width="72" height="72" patternUnits="userSpaceOnUse">
          <polygon points="36,6 66,36 36,66 6,36" fill="none" stroke="${p.primary}" stroke-width="1.8" opacity="0.5"/>
          <polygon points="36,16 56,36 36,56 16,36" fill="${p.secondary}" opacity="0.16"/>
          <circle cx="36" cy="36" r="3.5" fill="${p.accent}"/>
        </pattern>
        <rect width="600" height="400" fill="url(#pat)"/>
        <g transform="translate(300 185)">
          <rect x="-86" y="-86" width="172" height="172" fill="${p.surface}" fill-opacity="0.88" stroke="${p.primary}" stroke-width="2.5" transform="rotate(45)"/>
          <polygon points="0,-96 28,-28 96,0 28,28 0,96 -28,28 -96,0 -28,-28" fill="${p.secondary}" fill-opacity="0.22" stroke="${p.secondary}" stroke-width="2"/>
          <circle cx="0" cy="0" r="22" fill="${p.primary}"/>
          <circle cx="0" cy="0" r="8" fill="${p.surface}"/>
        </g>`;
    case 1:
      return `
        <g opacity="0.28">
          ${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 52}" y="0" width="${i % 2 === 0 ? 18 : 8}" height="400" fill="${i % 3 === 0 ? p.primary : p.secondary}"/>`).join('')}
        </g>
        <g transform="translate(300 185)">
          <rect x="-220" y="-76" width="440" height="152" rx="4" fill="${p.surface}" fill-opacity="0.92" stroke="${p.primary}" stroke-width="2"/>
          <line x1="-220" y1="-44" x2="220" y2="-44" stroke="${p.secondary}" stroke-width="8"/>
          <line x1="-220" y1="-24" x2="220" y2="-24" stroke="${p.accent}" stroke-width="4"/>
          <line x1="-220" y1="24" x2="220" y2="24" stroke="${p.accent}" stroke-width="4"/>
          <line x1="-220" y1="44" x2="220" y2="44" stroke="${p.secondary}" stroke-width="8"/>
          <polygon points="-90,0 -45,-18 0,0 45,-18 90,0 45,18 0,0 -45,18" fill="${p.primary}"/>
        </g>`;
    case 2:
      return `
        <pattern id="pat" width="60" height="60" patternUnits="userSpaceOnUse">
          <polygon points="30,8 54,52 6,52" fill="none" stroke="${p.secondary}" stroke-width="1.5" opacity="0.35"/>
        </pattern>
        <rect width="600" height="400" fill="url(#pat)"/>
        <g transform="translate(300 190)">
          <polygon points="0,-115 95,75 -95,75" fill="${p.surface}" fill-opacity="0.92" stroke="${p.primary}" stroke-width="3"/>
          <polygon points="0,-78 62,55 -62,55" fill="${p.primary}" fill-opacity="0.24" stroke="${p.secondary}" stroke-width="2"/>
          <polygon points="0,-42 32,35 -32,35" fill="${p.accent}" fill-opacity="0.65"/>
          <line x1="-150" y1="75" x2="150" y2="75" stroke="${p.primary}" stroke-width="3"/>
        </g>`;
    case 3:
      return `
        <pattern id="pat" width="84" height="84" patternUnits="userSpaceOnUse">
          <circle cx="42" cy="42" r="24" fill="none" stroke="${p.accent}" stroke-width="1.4" opacity="0.4"/>
        </pattern>
        <rect width="600" height="400" fill="url(#pat)"/>
        <g transform="translate(300 185) rotate(${angle})">
          <circle cx="0" cy="0" r="102" fill="${p.surface}" fill-opacity="0.9" stroke="${p.primary}" stroke-width="2"/>
          ${Array.from({ length: 8 }, (_, i) => `<ellipse cx="0" cy="-54" rx="16" ry="38" fill="${i % 2 === 0 ? p.primary : p.secondary}" fill-opacity="0.65" transform="rotate(${i * 45})"/>`).join('')}
          <circle cx="0" cy="0" r="18" fill="${p.accent}" stroke="${p.surface}" stroke-width="4"/>
        </g>`;
    case 4:
      return `
        <pattern id="pat" width="56" height="56" patternUnits="userSpaceOnUse">
          <path d="M0,28 L28,0 L56,28 L28,56 Z" fill="none" stroke="${p.primary}" stroke-width="1.4" opacity="0.4"/>
          <path d="M14,28 L28,14 L42,28 L28,42 Z" fill="${p.secondary}" opacity="0.16"/>
        </pattern>
        <rect width="600" height="400" fill="url(#pat)"/>
        <g transform="translate(300 185)">
          <polygon points="0,-100 130,0 0,100 -130,0" fill="${p.surface}" fill-opacity="0.92" stroke="${p.primary}" stroke-width="2.5"/>
          <polygon points="0,-64 84,0 0,64 -84,0" fill="${p.secondary}" fill-opacity="0.22" stroke="${p.secondary}" stroke-width="2"/>
          <polygon points="0,-32 42,0 0,32 -42,0" fill="${p.primary}"/>
        </g>`;
    case 5:
      return `
        <path d="M0,120 Q150,40 300,120 T600,120" fill="none" stroke="${p.secondary}" stroke-width="2" opacity="0.35"/>
        <path d="M0,260 Q150,180 300,260 T600,260" fill="none" stroke="${p.primary}" stroke-width="2" opacity="0.35"/>
        <g transform="translate(300 185)">
          <rect x="-150" y="-85" width="300" height="170" rx="85" fill="${p.surface}" fill-opacity="0.92" stroke="${p.primary}" stroke-width="2"/>
          <path d="M-95,0 Q-45,-55 0,0 Q45,55 95,0" fill="none" stroke="${p.primary}" stroke-width="4"/>
          <circle cx="-48" cy="-24" r="14" fill="${p.secondary}" fill-opacity="0.75"/>
          <circle cx="48" cy="24" r="14" fill="${p.accent}" fill-opacity="0.85"/>
          <circle cx="0" cy="0" r="10" fill="${p.primary}"/>
        </g>`;
    case 6:
      return `
        <g opacity="0.35">
          ${Array.from({ length: 6 }, (_, i) => `<polyline points="0,${65 * i + 20} 100,${65 * i - 10} 200,${65 * i + 20} 300,${65 * i - 10} 400,${65 * i + 20} 500,${65 * i - 10} 600,${65 * i + 20}" fill="none" stroke="${i % 2 === 0 ? p.primary : p.secondary}" stroke-width="2.5"/>`).join('')}
        </g>
        <g transform="translate(300 185)">
          <rect x="-175" y="-65" width="350" height="130" fill="${p.surface}" fill-opacity="0.92" stroke="${p.primary}" stroke-width="2"/>
          <polyline points="-145,25 -85,-25 -25,25 35,-25 95,25 145,-25" fill="none" stroke="${p.primary}" stroke-width="5" stroke-linejoin="round"/>
          <polyline points="-145,-10 -85,-42 -25,-10 35,-42 95,-10 145,-42" fill="none" stroke="${p.accent}" stroke-width="2.5"/>
        </g>`;
    default:
      return `
        <circle cx="300" cy="185" r="138" fill="none" stroke="${p.secondary}" stroke-width="1.5" stroke-dasharray="6 6" opacity="0.5"/>
        <g transform="translate(300 185) rotate(${angle})">
          <polygon points="0,-105 74,-74 105,0 74,74 0,105 -74,74 -105,0 -74,-74" fill="${p.surface}" fill-opacity="0.9" stroke="${p.primary}" stroke-width="2.5"/>
          <polygon points="0,-70 18,-18 70,0 18,18 0,70 -18,18 -70,0 -18,-18" fill="${p.primary}"/>
          <circle cx="0" cy="0" r="14" fill="${p.accent}"/>
        </g>`;
  }
}

function renderCraftArtwork(seed: string, subType: string | undefined, h: number, p: ArchivePalette): string {
  const key = `${seed} ${subType || ''}`.toLowerCase();
  if (key.includes('batik') || key.includes('sasambo')) {
    return `
      <pattern id="batik" width="64" height="64" patternUnits="userSpaceOnUse">
        <circle cx="16" cy="16" r="2.2" fill="${p.accent}" opacity="0.6"/>
        <circle cx="48" cy="48" r="2.2" fill="${p.accent}" opacity="0.6"/>
        <path d="M16,48 Q32,24 48,48" fill="none" stroke="${p.primary}" stroke-width="1.5" opacity="0.45"/>
      </pattern>
      <rect width="600" height="400" fill="url(#batik)"/>
      <g transform="translate(300 188)">
        <path d="M-95,70 L-70,-35 L0,-92 L70,-35 L95,70 Z" fill="${p.surface}" fill-opacity="0.93" stroke="${p.primary}" stroke-width="2.8"/>
        <path d="M-55,70 L-42,10 L42,10 L55,70 Z" fill="${p.secondary}" fill-opacity="0.22" stroke="${p.secondary}" stroke-width="2"/>
        <circle cx="0" cy="-35" r="16" fill="${p.accent}"/>
      </g>`;
  }
  if (key.includes('kayu') || key.includes('anyaman') || key.includes('timba')) {
    return `
      <g opacity="0.35">
        ${Array.from({ length: 10 }, (_, i) => `<path d="M0,${i * 42} Q200,${i * 42 + 16} 400,${i * 42 - 12} T600,${i * 42}" fill="none" stroke="${p.primary}" stroke-width="1.8"/>`).join('')}
      </g>
      <g transform="translate(300 185)">
        <rect x="-135" y="-82" width="270" height="164" rx="8" fill="${p.surface}" fill-opacity="0.92" stroke="${p.primary}" stroke-width="2.5"/>
        <rect x="-112" y="-58" width="224" height="116" fill="none" stroke="${p.secondary}" stroke-width="1.8" stroke-dasharray="10 4"/>
        <path d="M-70,0 Q-35,-42 0,0 T70,0" fill="none" stroke="${p.primary}" stroke-width="4"/>
        <circle cx="0" cy="0" r="12" fill="${p.accent}"/>
      </g>`;
  }
  if (key.includes('pewarna') || key.includes('alam')) {
    return `
      <circle cx="215" cy="175" r="76" fill="${p.secondary}" fill-opacity="0.32" stroke="${p.secondary}" stroke-width="2"/>
      <circle cx="325" cy="145" r="72" fill="${p.accent}" fill-opacity="0.42" stroke="${p.accent}" stroke-width="2"/>
      <circle cx="355" cy="225" r="68" fill="${p.primary}" fill-opacity="0.35" stroke="${p.primary}" stroke-width="2"/>
      <circle cx="290" cy="190" r="34" fill="${p.surface}" stroke="${p.primary}" stroke-width="2.5"/>`;
  }
  if (key.includes('rerempek')) {
    return `
      <g transform="translate(300 185)">
        ${Array.from({ length: 7 }, (_, i) => `<rect x="${-210 + i * 62}" y="-95" width="52" height="190" rx="3" fill="${i % 3 === 0 ? p.primary : i % 2 === 0 ? p.secondary : p.accent}" fill-opacity="${0.22 + (i % 3) * 0.18}" stroke="${p.ink}" stroke-opacity="0.3"/>`).join('')}
        <line x1="-225" y1="0" x2="225" y2="0" stroke="${p.surface}" stroke-width="6"/>
      </g>`;
  }
  const offset = (h % 3) * 12;
  return `
    <g opacity="0.32">
      ${Array.from({ length: 14 }, (_, i) => `<line x1="${i * 46}" y1="0" x2="${i * 46}" y2="400" stroke="${p.secondary}" stroke-width="2"/>`).join('')}
      ${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${i * 48 + offset}" x2="600" y2="${i * 48 + offset}" stroke="${p.primary}" stroke-width="1.6"/>`).join('')}
    </g>
    <g transform="translate(300 185)">
      <rect x="-170" y="-75" width="340" height="150" fill="${p.surface}" fill-opacity="0.92" stroke="${p.primary}" stroke-width="2.5"/>
      <line x1="-205" y1="-16" x2="205" y2="-16" stroke="${p.primary}" stroke-width="8" stroke-linecap="round"/>
      <line x1="-205" y1="18" x2="205" y2="18" stroke="${p.secondary}" stroke-width="5" stroke-linecap="round"/>
      <polygon points="0,-52 38,0 0,52 -38,0" fill="${p.accent}" fill-opacity="0.85" stroke="${p.surface}" stroke-width="3"/>
    </g>`;
}

function renderCultureArtwork(seed: string, subType: string | undefined, h: number, p: ArchivePalette): string {
  const key = `${seed} ${subType || ''}`.toLowerCase();
  if (key.includes('gua') || key.includes('air') || key.includes('timba')) {
    return `
      <path d="M0,310 Q160,255 300,305 T600,295 L600,400 L0,400 Z" fill="${p.secondary}" fill-opacity="0.2"/>
      <g transform="translate(300 185)">
        <path d="M-150,95 L-110,-65 Q0,-130 110,-65 L150,95 Z" fill="${p.surface}" fill-opacity="0.92" stroke="${p.primary}" stroke-width="2.5"/>
        <path d="M-75,95 L-55,-15 Q0,-58 55,-15 L75,95 Z" fill="${p.secondary}" fill-opacity="0.28"/>
        <path d="M-95,55 Q-45,35 0,55 T95,55" fill="none" stroke="${p.primary}" stroke-width="3"/>
        <path d="M-70,75 Q-35,60 0,75 T70,75" fill="none" stroke="${p.accent}" stroke-width="2.5"/>
      </g>`;
  }
  if (key.includes('batu-tambun') || key.includes('sawah')) {
    return `
      <g transform="translate(300 195)">
        <ellipse cx="0" cy="40" rx="220" ry="70" fill="${p.surface}" stroke="${p.primary}" stroke-width="2"/>
        <ellipse cx="0" cy="10" rx="170" ry="52" fill="${p.secondary}" fill-opacity="0.14" stroke="${p.secondary}" stroke-width="2"/>
        <ellipse cx="0" cy="-22" rx="118" ry="36" fill="${p.accent}" fill-opacity="0.22" stroke="${p.primary}" stroke-width="2"/>
        <circle cx="0" cy="-62" r="24" fill="${p.accent}" fill-opacity="0.8"/>
      </g>`;
  }
  if (key.includes('place') || key.includes('gubuk') || key.includes('kedondong') || key.includes('pancor') || key.includes('tempat')) {
    return `
      <line x1="60" y1="280" x2="540" y2="280" stroke="${p.secondary}" stroke-width="2" opacity="0.45"/>
      <g transform="translate(300 185)">
        <path d="M-135,75 L-100,-25 Q0,-125 100,-25 L135,75 Z" fill="${p.surface}" fill-opacity="0.93" stroke="${p.primary}" stroke-width="2.6"/>
        <rect x="-78" y="18" width="156" height="57" fill="${p.secondary}" fill-opacity="0.2" stroke="${p.secondary}" stroke-width="2"/>
        <line x1="0" y1="-98" x2="0" y2="-122" stroke="${p.accent}" stroke-width="4"/>
        <circle cx="0" cy="-126" r="7" fill="${p.accent}"/>
      </g>`;
  }
  if (key.includes('klenang') || key.includes('musik') || key.includes('zikir') || key.includes('saman')) {
    return `
      <g transform="translate(300 185)">
        <circle cx="0" cy="0" r="126" fill="none" stroke="${p.secondary}" stroke-width="1.5" stroke-dasharray="8 6" opacity="0.5"/>
        <circle cx="0" cy="0" r="95" fill="${p.surface}" fill-opacity="0.92" stroke="${p.primary}" stroke-width="2.5"/>
        <circle cx="-38" cy="0" r="28" fill="${p.primary}" fill-opacity="0.78"/>
        <circle cx="38" cy="0" r="28" fill="${p.secondary}" fill-opacity="0.78"/>
        <circle cx="-38" cy="0" r="9" fill="${p.accent}"/>
        <circle cx="38" cy="0" r="9" fill="${p.accent}"/>
      </g>`;
  }
  if (key.includes('osap')) {
    return `
      <g transform="translate(300 185)">
        <rect x="-150" y="-88" width="300" height="176" rx="6" fill="#FCFAF6" stroke="${p.secondary}" stroke-width="2.4"/>
        <rect x="-132" y="-70" width="264" height="140" fill="none" stroke="${p.accent}" stroke-width="1.5" stroke-dasharray="5 5"/>
        <line x1="-150" y1="0" x2="150" y2="0" stroke="${p.primary}" stroke-width="2" opacity="0.45"/>
        <line x1="0" y1="-88" x2="0" y2="88" stroke="${p.primary}" stroke-width="2" opacity="0.45"/>
      </g>`;
  }
  const ringOffset = (h % 4) * 8;
  return `
    <g transform="translate(300 185)">
      <circle cx="0" cy="0" r="118" fill="${p.surface}" fill-opacity="0.9" stroke="${p.primary}" stroke-width="2.5"/>
      <circle cx="0" cy="0" r="${82 - ringOffset}" fill="none" stroke="${p.secondary}" stroke-width="2"/>
      <polygon points="0,-64 16,-16 64,0 16,16 0,64 -16,16 -64,0 -16,-16" fill="${p.primary}" fill-opacity="0.3" stroke="${p.primary}" stroke-width="1.8"/>
      <circle cx="0" cy="0" r="18" fill="${p.accent}"/>
    </g>`;
}

// Fallback cultural imagery patterns based on entity type and item identity
export function getFallbackImage(
  type: 'motif' | 'craft' | 'culture' | 'history' | 'profile',
  context?: FallbackVisualContext
): string {
  if (type === 'profile') {
    const profileSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="#E9DFD0"/><circle cx="100" cy="80" r="40" fill="#C9B69C"/><path d="M40,170 C40,130 160,130 160,170" fill="#C9B69C"/></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(profileSvg)}`;
  }

  const seed = `${context?.slug || context?.id || context?.title || type}`;
  const h = hashSeed(seed);
  const palette = ARCHIVE_PALETTES[h % ARCHIVE_PALETTES.length];
  const labelText = context?.codeName || context?.title || seed.replace(/^p62-/, '').replace(/-/g, ' ').toUpperCase();
  const shortLabel = escapeXml(labelText.length > 34 ? `${labelText.slice(0, 31)}...` : labelText);
  const categoryBadge =
    type === 'motif'
      ? 'ILUSTRASI MOTIF ARSIP'
      : type === 'craft'
        ? 'ILUSTRASI KRIYA ARSIP'
        : type === 'history'
          ? 'ILUSTRASI KRONIK DESA'
          : context?.subType?.includes('tempat') || seed.includes('place') || seed.includes('gua') || seed.includes('timba') || seed.includes('batu') || seed.includes('gubuk')
            ? 'ILUSTRASI LANSKAP DESA'
            : 'ILUSTRASI TRADISI ARSIP';

  let artwork = '';
  if (type === 'motif') {
    artwork = renderMotifArtwork(seed, h, palette);
  } else if (type === 'craft') {
    artwork = renderCraftArtwork(seed, context?.subType, h, palette);
  } else if (type === 'culture') {
    artwork = renderCultureArtwork(seed, context?.subType, h, palette);
  } else {
    artwork = `
      <line x1="60" y1="185" x2="540" y2="185" stroke="${palette.primary}" stroke-width="2" opacity="0.5"/>
      <rect x="110" y="75" width="380" height="215" rx="6" fill="${palette.surface}" fill-opacity="0.93" stroke="${palette.primary}" stroke-width="2.4"/>
      <circle cx="195" cy="185" r="14" fill="${palette.primary}"/>
      <circle cx="300" cy="185" r="18" fill="${palette.accent}"/>
      <circle cx="405" cy="185" r="14" fill="${palette.secondary}"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <rect width="600" height="400" fill="${palette.bg}"/>
    ${artwork}
    <rect x="20" y="20" width="560" height="360" fill="none" stroke="${palette.primary}" stroke-opacity="0.22" stroke-width="1.5"/>
    <rect x="44" y="314" width="512" height="54" rx="4" fill="${palette.surface}" fill-opacity="0.94" stroke="${palette.primary}" stroke-opacity="0.28"/>
    <text x="300" y="335" font-family="system-ui, sans-serif" font-size="10" letter-spacing="2" fill="${palette.secondary}" text-anchor="middle" font-weight="700">${categoryBadge}</text>
    <text x="300" y="356" font-family="Georgia, serif" font-size="15" fill="${palette.ink}" text-anchor="middle" font-weight="700">${shortLabel}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
