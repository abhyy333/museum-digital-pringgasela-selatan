#!/usr/bin/env node
/**
 * Phase 6.2 Comprehensive Automated Verification Suite
 * Tests:
 *   1. Editorial & antislop constraints (zero em-dashes in new files, 13 Batik Sasambo motif names, 6 Heritage Places, no invented GPS)
 *   2. Public API function (`functions/museum-public-api/src/main.js`) with mock TablesDB:
 *      - draft & in_review rows NEVER returned by public endpoints
 *      - published rows attach whitelisted `.sources` and omit `createdById`/`reviewedById`
 *      - `?category=` filter works on `/cultures`
 *      - `/sources` endpoint lists catalog sources and gracefully handles unmigrated tables (returns [])
 *      - Existing baseline records remain intact
 *   3. Production `dist/` hygiene (no source maps, no secret leakage)
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  REVIEW_DATE,
  PHASE6_2_SOURCES,
  PHASE6_2_CATEGORIES,
  PHASE6_2_CONTRIBUTORS,
} from './data/phase6_2_sources_and_taxonomies.mjs';
import {
  PHASE6_2_CRAFTS,
  PHASE6_2_CULTURES,
  PHASE6_2_HISTORY,
} from './data/phase6_2_collections_crafts_cultures.mjs';
import { PHASE6_2_MOTIFS } from './data/phase6_2_motifs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function runEditorialAndFileChecks() {
  const checkedFiles = [
    'scripts/phase6_2_migrate_and_seed.mjs',
    'scripts/data/phase6_2_sources_and_taxonomies.mjs',
    'scripts/data/phase6_2_collections_crafts_cultures.mjs',
    'scripts/data/phase6_2_motifs.mjs',
    'src/utils/sourceHelpers.ts',
    'src/components/admin/EntitySourceManager.tsx',
    'src/components/admin/AdminSourceStatusBadge.tsx',
    'src/components/public/SourceAttributionPanel.tsx',
    'src/components/public/VerificationScopeBadge.tsx',
    'src/pages/public/CulturesPage.tsx',
  ];

  for (const rel of checkedFiles) {
    const abs = path.join(ROOT_DIR, rel);
    const content = fs.readFileSync(abs, 'utf8');
    assert.equal(content.includes('\u2014'), false, `Em-dash found in new/updated file: ${rel}`);
  }

  // Check all 13 Batik Sasambo motifs in Collection 3C (separate from traditional weaving_motifs)
  const batik = PHASE6_2_CRAFTS.find((c) => c.$id === 'p62-craft-batik-sasambo');
  const batikMotifCatalog = PHASE6_2_CRAFTS.find((c) => c.$id === 'p62-craft-motif-batik');
  assert.ok(batik, 'Missing Collection Batik Sasambo');
  assert.ok(batikMotifCatalog, 'Missing separate Batik Sasambo motif catalog');
  assert.equal(batikMotifCatalog.categoryId, 'p62-cat-motif-batik', 'Batik Sasambo motifs must use dedicated batik category');
  const batikText = JSON.stringify(batikMotifCatalog.translations).toLowerCase();
  const expectedMotifNames = [
    'lumbung',
    'perisaian',
    'gendang beleq',
    'kangkung',
    'nyale',
    'ares',
    'bebetulak',
    'reragian',
    'besopok',
    'gunung',
    'lontar',
    'lomboq buaq',
    'seribu masjid',
  ];
  for (const motifName of expectedMotifNames) {
    assert.ok(batikText.includes(motifName), `Batik Sasambo catalog missing motif name: ${motifName}`);
    assert.equal(
      PHASE6_2_MOTIFS.some((m) => m.slug.includes(motifName.replace(/\s+/g, '-'))),
      false,
      `Batik Sasambo motif ${motifName} must NOT be placed into weaving_motifs`
    );
  }

  // Check Pewarna Alami Tenun and 5 JRT 2024 motifs
  assert.ok(PHASE6_2_CRAFTS.some((c) => c.$id === 'p62-craft-pewarna-alami'), 'Missing Pewarna Alami craft');
  for (const motifId of ['p62-motif-kembang-mudi', 'p62-motif-bayanan-lama', 'p62-motif-sari-menanti', 'p62-motif-sundawa', 'p62-motif-pucuk-rebung']) {
    assert.ok(PHASE6_2_MOTIFS.some((m) => m.$id === motifId), `Missing motif: ${motifId}`);
  }

  // Check all Phase 6.2 items are published while keeping honest source verification statuses
  for (const list of [PHASE6_2_CRAFTS, PHASE6_2_MOTIFS, PHASE6_2_CULTURES, PHASE6_2_HISTORY]) {
    for (const row of list) {
      assert.equal(row.status, 'published', `${row.$id} must be published`);
    }
  }
  const kayu = PHASE6_2_CRAFTS.find((c) => c.$id === 'p62-craft-kayu-timba-gerah');
  assert.equal(kayu?.sources?.[0]?.verificationStatus, 'needs_verification', `${kayu?.$id} must retain needs_verification source badge`);
  for (const confirmCultureId of ['p62-cult-boteng-tunggul', 'p62-cult-kain-osap']) {
    const row = PHASE6_2_CULTURES.find((c) => c.$id === confirmCultureId);
    assert.equal(
      row?.sources?.some((s) => s.verificationStatus === 'custodian_confirmation_required'),
      true,
      `${confirmCultureId} must retain custodian_confirmation_required metadata`
    );
  }
  for (const histId of ['p62-hist-tgh-toyyib', 'p62-hist-knp-dongdala', 'p62-hist-alunan-budaya']) {
    assert.ok(PHASE6_2_HISTORY.some((h) => h.$id === histId), `Missing history/event entry: ${histId}`);
  }

  // Check all 6 Heritage Places present without coordinate spoofing
  const places = PHASE6_2_CULTURES.filter((c) => c.categoryId === 'p62-cat-tempat-warisan');
  assert.equal(places.length, 6, 'Expected 6 Local Heritage Places in Collection 10');
  const coordRegex = /-\d+\.\d{3,},\s*11\d\.\d{3,}/;
  for (const p of places) {
    assert.equal(coordRegex.test(JSON.stringify(p)), false, `Unverified GPS coordinates found in ${p.$id}`);
  }

  // Check initial 7 motifs present in Collection 9 without synthetic codeName identifiers
  const motifTextAll = JSON.stringify(PHASE6_2_MOTIFS).toLowerCase();
  for (const m of ['sundawa', 'sari menanti', 'ragi genep', 'pucuk rebung', 'abayan', 'ragi poposan', 'ragi tunggul']) {
    assert.ok(motifTextAll.includes(m), `Motif encyclopedia missing initial motif: ${m}`);
  }
  for (const m of PHASE6_2_MOTIFS) {
    assert.equal(m.codeName, null, `${m.$id} must not carry fabricated motif codeName`);
  }

  // Ensure artificial SVG motif artwork is absent from media utilities & public collection cards
  const mediaUtilSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/utils/media.ts'), 'utf8');
  assert.equal(mediaUtilSrc.includes('<polygon'), false, 'Artificial SVG motif geometry must not exist in media.ts');
  assert.equal(mediaUtilSrc.includes('renderMotifArtwork'), false, 'Artificial motif renderer must be removed');
  const placeholderSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/components/public/EditorialMediaPlaceholder.tsx'), 'utf8');
  assert.ok(placeholderSrc.includes('Dokumentasi sedang disiapkan'), 'Editorial placeholder label missing');

  console.log('[ok] Editorial integrity, motif coverage, heritage places & zero em-dash checks passed');
}

function buildMockDatabase({ includeSourcesTables = true } = {}) {
  const db = new Map([
    ['sources', []],
    ['entity_sources', []],
    ['categories', [{ $id: 'cat-tenun', slug: 'tenun-gedogan', type: 'craft', nameId: 'Tenun Gedogan', nameEn: 'Gedogan Handloom', sortOrder: 1 }]],
    ['contributors', [{ $id: 'contrib-mariam', slug: 'inaq-mariam', name: 'Inaq Mariam', type: 'penenun', dusun: 'Gubuk Lauk' }]],
    ['crafts', []],
    ['craft_translations', []],
    ['craft_media', []],
    ['weaving_motifs', [{ $id: 'motif-subahnale', slug: 'motif-subahnale', codeName: 'SBN-PGL', status: 'published', isFeatured: true, categoryId: 'cat-tenun', contributorId: 'contrib-mariam', createdById: 'legacy-admin', reviewedById: 'legacy-reviewer', $createdAt: '2026-01-01T00:00:00Z' }]],
    ['motif_translations', [{ $id: 'mt-subahnale-id', motifId: 'motif-subahnale', locale: 'id', name: 'Subahnale', philosophy: 'Nilai kesabaran' }]],
    ['motif_media', []],
    ['cultures', [{ $id: 'cult-dzikir-saman', slug: 'dzikir-saman', categoryId: 'cat-tradisi', periodicity: 'tahunan', status: 'published', isFeatured: true, createdById: 'legacy-admin', $createdAt: '2026-01-01T00:00:00Z' }]],
    ['culture_translations', [{ $id: 'ct-dzikir-id', cultureId: 'cult-dzikir-saman', locale: 'id', title: 'Dzikir Saman', summary: 'Tradisi zikir', description: 'Desk' }]],
    ['culture_media', []],
    ['village_history', [{ $id: 'hist-era-awal', slug: 'era-awal', startYear: 1850, endYear: 1945, sortOrder: 1, status: 'published', createdById: 'legacy-admin' }]],
    ['history_translations', [{ $id: 'ht-awal-id', historyId: 'hist-era-awal', locale: 'id', eraTitle: 'Era Awal', narrative: 'Narasi awal' }]],
    ['museum_settings', [{ $id: 's1', settingKey: 'museum_name', settingValue: 'Museum Digital Pringgasela Selatan' }]],
    ['media_assets', []],
  ]);

  if (includeSourcesTables) {
    db.get('sources').push(...PHASE6_2_SOURCES.map((s) => ({ ...s })));
  }

  for (const c of PHASE6_2_CATEGORIES) {
    if (c.$id === 'cat-tenun') continue;
    db.get('categories').push({ ...c });
  }
  db.get('contributors').push(...PHASE6_2_CONTRIBUTORS.map((c) => ({ ...c })));

  const linkList = db.get('entity_sources');
  const pushLinks = (entityType, entityId, sources = []) => {
    sources.forEach((s, idx) => {
      linkList.push({
        $id: `link-${entityId}-${idx}`,
        entityType,
        entityId,
        sourceId: s.sourceId,
        geographicScope: s.geographicScope,
        verificationStatus: s.verificationStatus,
        citationDetail: s.citationDetail || null,
        lastReviewedDate: REVIEW_DATE,
        sortOrder: idx,
      });
    });
  };

  for (const craft of PHASE6_2_CRAFTS) {
    db.get('crafts').push({
      $id: craft.$id,
      slug: craft.slug,
      categoryId: craft.categoryId,
      craftType: craft.craftType,
      status: craft.status,
      isFeatured: craft.isFeatured,
      contributorId: craft.contributorId,
      createdById: 'seed-actor',
      reviewedById: 'secret-reviewer-id',
      $createdAt: '2026-12-06T00:00:00Z',
    });
    for (const tr of craft.translations) {
      db.get('craft_translations').push({ $id: `${craft.$id}-${tr.locale}`, craftId: craft.$id, ...tr });
    }
    pushLinks('craft', craft.$id, craft.sources);
  }
  db.get('crafts').push({
    $id: 'mock-craft-in-review',
    slug: 'mock-craft-in-review',
    categoryId: 'cat-tenun',
    craftType: 'tenun_gedogan',
    status: 'in_review',
    isFeatured: false,
    createdById: 'seed-actor',
    $createdAt: '2026-12-06T00:00:00Z',
  });

  for (const motif of PHASE6_2_MOTIFS) {
    db.get('weaving_motifs').push({
      $id: motif.$id,
      slug: motif.slug,
      codeName: motif.codeName,
      categoryId: motif.categoryId,
      primaryCraftId: motif.primaryCraftId,
      contributorId: motif.contributorId,
      status: motif.status,
      isFeatured: motif.isFeatured,
      createdById: 'seed-actor',
      $createdAt: '2026-12-06T00:00:00Z',
    });
    for (const tr of motif.translations) {
      db.get('motif_translations').push({ $id: `${motif.$id}-${tr.locale}`, motifId: motif.$id, ...tr });
    }
    pushLinks('motif', motif.$id, motif.sources);
  }
  db.get('weaving_motifs').push({
    $id: 'mock-motif-draft',
    slug: 'mock-motif-draft',
    categoryId: 'cat-tenun',
    status: 'draft',
    isFeatured: false,
    createdById: 'seed-actor',
    $createdAt: '2026-12-06T00:00:00Z',
  });

  for (const cult of PHASE6_2_CULTURES) {
    db.get('cultures').push({
      $id: cult.$id,
      slug: cult.slug,
      categoryId: cult.categoryId,
      periodicity: cult.periodicity,
      status: cult.status,
      isFeatured: cult.isFeatured,
      contributorId: cult.contributorId || null,
      createdById: 'seed-actor',
      $createdAt: '2026-12-06T00:00:00Z',
    });
    for (const tr of cult.translations) {
      db.get('culture_translations').push({ $id: `${cult.$id}-${tr.locale}`, cultureId: cult.$id, ...tr });
    }
    pushLinks('culture', cult.$id, cult.sources);
  }
  db.get('cultures').push({
    $id: 'mock-culture-draft',
    slug: 'mock-culture-draft',
    categoryId: 'p62-cat-tradisi-ritual',
    periodicity: 'insidental',
    status: 'draft',
    isFeatured: false,
    createdById: 'seed-actor',
    $createdAt: '2026-12-06T00:00:00Z',
  });

  for (const hist of PHASE6_2_HISTORY) {
    db.get('village_history').push({
      $id: hist.$id,
      slug: hist.slug,
      startYear: hist.startYear,
      endYear: hist.endYear,
      sortOrder: hist.sortOrder,
      status: hist.status,
      createdById: 'seed-actor',
    });
    for (const tr of hist.translations) {
      db.get('history_translations').push({ $id: `${hist.$id}-${tr.locale}`, historyId: hist.$id, ...tr });
    }
    pushLinks('history', hist.$id, hist.sources);
  }

  return db;
}

async function runPublicApiTests() {
  let activeDb = buildMockDatabase({ includeSourcesTables: true });
  let failMissingSourceTables = false;

  const mockNodeAppwriteSource = `
    export class Client {
      setEndpoint() { return this; }
      setProject() { return this; }
      setKey() { return this; }
    }
    export const Permission = { read: (r) => 'read(' + r + ')' };
    export const Role = { any: () => 'any', team: (t) => 'team:' + t };
    export class Storage {
      async getFile() { throw new Error('not found'); }
    }
    export const Query = {
      equal: (field, value) => ({ kind: 'equal', field, value }),
      limit: (value) => ({ kind: 'limit', value }),
      offset: (value) => ({ kind: 'offset', value }),
      orderAsc: (field) => ({ kind: 'orderAsc', field }),
      orderDesc: (field) => ({ kind: 'orderDesc', field }),
    };
    export class TablesDB {
      async getRow(_dbId, tableId, rowId) {
        const state = globalThis.__P62_MOCK_STATE;
        if (state.failMissingSourceTables && (tableId === 'sources' || tableId === 'entity_sources')) {
          const e = new Error('Table not found');
          e.code = 404;
          throw e;
        }
        const rows = state.db.get(tableId) || [];
        const match = rows.find((r) => r.$id === rowId);
        if (!match) throw new Error('Row not found: ' + tableId + '/' + rowId);
        return match;
      }
      async listRows(_dbId, tableId, queries = []) {
        const state = globalThis.__P62_MOCK_STATE;
        if (state.failMissingSourceTables && (tableId === 'sources' || tableId === 'entity_sources')) {
          const e = new Error('Table not found');
          e.code = 404;
          throw e;
        }
        let rows = [...(state.db.get(tableId) || [])];
        let limit = 100;
        let offset = 0;
        for (const q of queries) {
          if (q?.kind === 'equal') {
            rows = rows.filter((r) => r[q.field] === q.value);
          } else if (q?.kind === 'orderAsc') {
            rows.sort((a, b) => (a[q.field] ?? 0) > (b[q.field] ?? 0) ? 1 : -1);
          } else if (q?.kind === 'orderDesc') {
            rows.sort((a, b) => (a[q.field] ?? 0) < (b[q.field] ?? 0) ? 1 : -1);
          } else if (q?.kind === 'limit') {
            limit = q.value;
          } else if (q?.kind === 'offset') {
            offset = q.value;
          }
        }
        const total = rows.length;
        return { total, rows: rows.slice(offset, offset + limit) };
      }
    }
  `;

  globalThis.__P62_MOCK_STATE = { db: activeDb, failMissingSourceTables: false };

  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === 'node-appwrite') {
        return { shortCircuit: true, url: 'mock://node-appwrite' };
      }
      return nextResolve(specifier, context);
    },
    load(url, context, nextLoad) {
      if (url === 'mock://node-appwrite') {
        return { shortCircuit: true, format: 'module', source: mockNodeAppwriteSource };
      }
      return nextLoad(url, context);
    },
  });

  const apiUrl = pathToFileURL(path.join(ROOT_DIR, 'functions/museum-public-api/src/main.js')).href;
  const { default: handler } = await import(apiUrl);

  async function invoke(reqPath, query = {}) {
    let statusCode = 200;
    let payload = null;
    await handler({
      req: { method: 'GET', path: reqPath, query, headers: {} },
      res: {
        json(data, status = 200) {
          statusCode = status;
          payload = data;
          return payload;
        },
        text(data, status = 200) {
          statusCode = status;
          payload = data;
          return payload;
        },
      },
      log: () => {},
      error: (msg) => console.error('[api-err]', msg),
    });
    return { statusCode, payload };
  }

  // 1. Draft / in_review MUST NOT leak publicly
  const draftCraftRes = await invoke('/crafts/mock-craft-in-review');
  assert.equal(draftCraftRes.statusCode, 404, 'in_review craft must return 404 on public API');
  const draftCultureRes = await invoke('/cultures/mock-culture-draft');
  assert.equal(draftCultureRes.statusCode, 404, 'draft culture must return 404 on public API');

  // 2. Published craft includes sources & strips internal fields
  const craftsList = await invoke('/crafts');
  assert.equal(craftsList.statusCode, 200);
  assert.equal(craftsList.payload.items.length, PHASE6_2_CRAFTS.length, 'All published crafts should appear');
  const craftDetail = await invoke('/crafts/tenun-gedogan-pringgasela-selatan');
  assert.equal(craftDetail.statusCode, 200);
  assert.equal(craftDetail.payload.craft.createdById, undefined, 'createdById must never leak');
  assert.equal(craftDetail.payload.craft.reviewedById, undefined, 'reviewedById must never leak');
  assert.ok(craftDetail.payload.craft.sources.length === 4, 'Published craft should resolve 4 sources');

  // 3. Motifs preserve existing record & expose sources on published Phase 6.2 motifs while hiding draft
  const motifsList = await invoke('/motifs');
  assert.equal(motifsList.statusCode, 200);
  const motifSlugs = motifsList.payload.items.map((m) => m.slug);
  assert.ok(motifSlugs.includes('motif-subahnale'), 'Existing motif-subahnale must stay intact');
  assert.ok(motifSlugs.includes('motif-sundawa'), 'Published Sundawa motif must appear');
  assert.ok(motifSlugs.includes('motif-ragi-genep'), 'Published Ragi Genep must appear');
  assert.equal(motifSlugs.includes('mock-motif-draft'), false, 'Synthetic draft motif must NOT appear');

  // 4. Cultures ?category= filter works
  const heritageFiltered = await invoke('/cultures', { category: 'p62-cat-tempat-warisan' });
  assert.equal(heritageFiltered.statusCode, 200);
  assert.equal(heritageFiltered.payload.items.length, 6);
  assert.ok(heritageFiltered.payload.items.some((item) => item.slug === 'tempat-air-terjun-gua-kopong'));
  assert.ok(heritageFiltered.payload.items[0].sources.length >= 1);

  const nonMatchingCat = await invoke('/cultures', { category: 'cat-tradisi' });
  assert.equal(nonMatchingCat.statusCode, 200);
  assert.equal(nonMatchingCat.payload.items.some((c) => c.slug === 'dzikir-saman'), true);
  assert.equal(nonMatchingCat.payload.items.some((c) => c.slug === 'tempat-air-terjun-gua-kopong'), false);

  // 5. History keeps existing record intact & returns published Phase 6.2 eras
  const histRes = await invoke('/history');
  assert.equal(histRes.statusCode, 200);
  assert.equal(histRes.payload.eras.length, 1 + PHASE6_2_HISTORY.length);
  assert.equal(histRes.payload.eras[0].slug, 'era-awal');

  // 6. /sources returns catalog
  const sourcesRes = await invoke('/sources');
  assert.equal(sourcesRes.statusCode, 200);
  assert.equal(sourcesRes.payload.sources.length, 10);

  // 7. Backward compatibility when `sources` / `entity_sources` tables do not exist yet
  globalThis.__P62_MOCK_STATE.failMissingSourceTables = true;
  const fallbackCraft = await invoke('/crafts/tenun-gedogan-pringgasela-selatan');
  assert.equal(fallbackCraft.statusCode, 200, 'Public API must degrade gracefully if sources table is unmigrated');
  assert.deepEqual(fallbackCraft.payload.craft.sources, []);
  const fallbackSources = await invoke('/sources');
  assert.equal(fallbackSources.statusCode, 200);
  assert.deepEqual(fallbackSources.payload.sources, []);

  console.log('[ok] Public API integration, gatekeeping, category filter & fallback tests passed');
}

function runBuildHygieneCheck() {
  const distDir = path.join(ROOT_DIR, 'dist');
  assert.ok(fs.existsSync(distDir), 'dist/ directory must exist (run npm run build first)');
  const assetsDir = path.join(distDir, 'assets');
  const files = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : [];
  for (const f of files) {
    assert.equal(f.endsWith('.map'), false, `Source map found in production dist: ${f}`);
    if (f.endsWith('.js')) {
      const js = fs.readFileSync(path.join(assetsDir, f), 'utf8');
      assert.equal(js.includes('APPWRITE_API_KEY'), false, `Secret marker found in bundle: ${f}`);
    }
  }
  console.log('[ok] Production dist/ hygiene verified (no sourcemaps, no API key strings)');
}

await runEditorialAndFileChecks();
await runPublicApiTests();
runBuildHygieneCheck();
