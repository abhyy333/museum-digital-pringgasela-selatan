#!/usr/bin/env node
/**
 * Phase 6.2 Idempotent Schema Migration, Seed & Rollback Script
 * Museum Digital Pringgasela Selatan
 *
 * Flags:
 *   --dry-run       Validate all IDs, field lengths, bilingual parity, source links & editorial rules offline
 *   --migrate-only  Ensure `sources` and `entity_sources` tables, columns, and indexes exist in Appwrite
 *   --seed-only     Upsert Phase 6.2 `p62-*` records idempotently without modifying existing non-`p62-` records
 *   --rollback      Delete only `p62-*` records in reverse dependency order (existing content remains intact)
 *   --drop-tables   Used with `--rollback` to also drop `entity_sources` and `sources` tables
 *   --use-cli       Execute via authenticated local Appwrite CLI session (no APPWRITE_API_KEY required)
 *
 * Environment variables for live execution:
 *   APPWRITE_ENDPOINT   (default: https://sgp.cloud.appwrite.io/v1)
 *   APPWRITE_PROJECT_ID (default: 6affdaa0003c416ecdb0)
 *   APPWRITE_DATABASE_ID (default: museum_digital)
 *   APPWRITE_API_KEY    (required unless --dry-run or --use-cli)
 *   APPWRITE_CLI_BIN    (optional path to appwrite CLI executable)
 *   MUSEUM_SEED_ACTOR_ID (default: adminkkn-peneliti)
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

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

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const MIGRATE_ONLY = args.has('--migrate-only');
const SEED_ONLY = args.has('--seed-only');
const ROLLBACK = args.has('--rollback');
const DROP_TABLES = args.has('--drop-tables');
const API_KEY = process.env.APPWRITE_API_KEY || '';
const USE_CLI = args.has('--use-cli') || (!DRY_RUN && !API_KEY);

const ENDPOINT = (process.env.APPWRITE_ENDPOINT || 'https://sgp.cloud.appwrite.io/v1').replace(/\/$/, '');
const PROJECT_ID = process.env.APPWRITE_PROJECT_ID || '6affdaa0003c416ecdb0';
const DATABASE_ID = process.env.APPWRITE_DATABASE_ID || 'museum_digital';
const SEED_ACTOR_ID = (process.env.MUSEUM_SEED_ACTOR_ID || 'adminkkn-peneliti').slice(0, 36);

function makeShortId(prefix, rawSlug) {
  const clean = rawSlug.replace(/^p62-/, '').replace(/[^a-z0-9]/gi, '').toLowerCase();
  const base = `${prefix}-${clean}`;
  if (base.length <= 36) return base;
  let hash = 0;
  for (let i = 0; i < rawSlug.length; i += 1) {
    hash = ((hash << 5) - hash + rawSlug.charCodeAt(i)) | 0;
  }
  const suffix = Math.abs(hash).toString(36).slice(0, 6);
  return `${prefix}-${clean.slice(0, 36 - prefix.length - suffix.length - 2)}-${suffix}`;
}

function makeLinkId(entityId, sourceId, idx) {
  const e = entityId.replace(/^p62-/, '').replace(/[^a-z0-9]/gi, '').slice(0, 12);
  const s = sourceId.replace(/^p62-src-/, '').replace(/[^a-z0-9]/gi, '').slice(0, 12);
  const candidate = `p62-es-${e}-${s}-${idx}`;
  if (candidate.length <= 36) return candidate;
  let hash = 0;
  const full = `${entityId}:${sourceId}:${idx}`;
  for (let i = 0; i < full.length; i += 1) {
    hash = ((hash << 5) - hash + full.charCodeAt(i)) | 0;
  }
  return `p62-es-${Math.abs(hash).toString(36).slice(0, 16)}-${idx}`.slice(0, 36);
}

function loadAppwriteSchema() {
  const configPath = path.join(ROOT_DIR, 'appwrite.config.json');
  const raw = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const tableMap = new Map();
  for (const t of raw.tables || []) {
    tableMap.set(t.$id, t);
  }
  return tableMap;
}

function buildNormalizedDataset() {
  const entitySources = [];

  const crafts = PHASE6_2_CRAFTS.map((c) => {
    const translations = c.translations.map((tr) => ({
      $id: makeShortId(`p62-ct-${tr.locale}`, c.$id),
      craftId: c.$id,
      locale: tr.locale,
      title: tr.title,
      summary: tr.summary,
      technique: tr.technique ?? null,
      materials: tr.materials ?? null,
      description: tr.description,
      culturalMeaning: tr.culturalMeaning ?? null,
    }));
    (c.sources || []).forEach((src, idx) => {
      entitySources.push({
        $id: makeLinkId(c.$id, src.sourceId, idx),
        entityType: 'craft',
        entityId: c.$id,
        sourceId: src.sourceId,
        geographicScope: src.geographicScope,
        verificationStatus: src.verificationStatus,
        citationDetail: src.citationDetail ?? null,
        lastReviewedDate: REVIEW_DATE,
        sortOrder: idx,
      });
    });
    return {
      row: {
        $id: c.$id,
        slug: c.slug,
        categoryId: c.categoryId,
        craftType: c.craftType,
        status: c.status,
        isFeatured: Boolean(c.isFeatured),
        createdById: SEED_ACTOR_ID,
        contributorId: c.contributorId ?? null,
        reviewedById: null,
      },
      translations,
    };
  });

  const motifs = PHASE6_2_MOTIFS.map((m) => {
    const translations = m.translations.map((tr) => ({
      $id: makeShortId(`p62-mt-${tr.locale}`, m.$id),
      motifId: m.$id,
      locale: tr.locale,
      name: tr.name,
      visualDescription: tr.visualDescription ?? null,
      philosophy: tr.philosophy,
      technique: tr.technique ?? null,
      historicalUsage: tr.historicalUsage ?? null,
      originStory: tr.originStory ?? null,
    }));
    (m.sources || []).forEach((src, idx) => {
      entitySources.push({
        $id: makeLinkId(m.$id, src.sourceId, idx),
        entityType: 'motif',
        entityId: m.$id,
        sourceId: src.sourceId,
        geographicScope: src.geographicScope,
        verificationStatus: src.verificationStatus,
        citationDetail: src.citationDetail ?? null,
        lastReviewedDate: REVIEW_DATE,
        sortOrder: idx,
      });
    });
    return {
      row: {
        $id: m.$id,
        slug: m.slug,
        codeName: m.codeName ?? null,
        categoryId: m.categoryId ?? null,
        primaryCraftId: m.primaryCraftId ?? null,
        contributorId: m.contributorId ?? null,
        status: m.status,
        isFeatured: Boolean(m.isFeatured),
        createdById: SEED_ACTOR_ID,
        reviewedById: null,
      },
      translations,
    };
  });

  const cultures = PHASE6_2_CULTURES.map((c) => {
    const translations = c.translations.map((tr) => ({
      $id: makeShortId(`p62-cu-${tr.locale}`, c.$id),
      cultureId: c.$id,
      locale: tr.locale,
      title: tr.title,
      summary: tr.summary,
      description: tr.description,
      ritualProcedure: tr.ritualProcedure ?? null,
      spiritualValue: tr.spiritualValue ?? null,
    }));
    (c.sources || []).forEach((src, idx) => {
      entitySources.push({
        $id: makeLinkId(c.$id, src.sourceId, idx),
        entityType: 'culture',
        entityId: c.$id,
        sourceId: src.sourceId,
        geographicScope: src.geographicScope,
        verificationStatus: src.verificationStatus,
        citationDetail: src.citationDetail ?? null,
        lastReviewedDate: REVIEW_DATE,
        sortOrder: idx,
      });
    });
    return {
      row: {
        $id: c.$id,
        slug: c.slug,
        categoryId: c.categoryId,
        periodicity: c.periodicity,
        status: c.status,
        isFeatured: Boolean(c.isFeatured),
        createdById: SEED_ACTOR_ID,
        contributorId: c.contributorId ?? null,
      },
      translations,
    };
  });

  const history = PHASE6_2_HISTORY.map((h) => {
    const translations = h.translations.map((tr) => ({
      $id: makeShortId(`p62-ht-${tr.locale}`, h.$id),
      historyId: h.$id,
      locale: tr.locale,
      eraTitle: tr.eraTitle,
      narrative: tr.narrative,
      keyFigures: tr.keyFigures ?? null,
      legacyToday: tr.legacyToday ?? null,
    }));
    (h.sources || []).forEach((src, idx) => {
      entitySources.push({
        $id: makeLinkId(h.$id, src.sourceId, idx),
        entityType: 'history',
        entityId: h.$id,
        sourceId: src.sourceId,
        geographicScope: src.geographicScope,
        verificationStatus: src.verificationStatus,
        citationDetail: src.citationDetail ?? null,
        lastReviewedDate: REVIEW_DATE,
        sortOrder: idx,
      });
    });
    return {
      row: {
        $id: h.$id,
        slug: h.slug,
        startYear: h.startYear ?? null,
        endYear: h.endYear ?? null,
        sortOrder: h.sortOrder ?? 0,
        status: h.status,
        createdById: SEED_ACTOR_ID,
      },
      translations,
    };
  });

  const contributors = PHASE6_2_CONTRIBUTORS.map((c) => {
    (c.sources || []).forEach((src, idx) => {
      entitySources.push({
        $id: makeLinkId(c.$id, src.sourceId, idx),
        entityType: 'contributor',
        entityId: c.$id,
        sourceId: src.sourceId,
        geographicScope: src.geographicScope,
        verificationStatus: src.verificationStatus,
        citationDetail: src.citationDetail ?? null,
        lastReviewedDate: REVIEW_DATE,
        sortOrder: idx,
      });
    });
    return {
      $id: c.$id,
      slug: c.slug,
      name: c.name,
      type: c.type,
      dusun: c.dusun ?? null,
      experienceYears: c.experienceYears ?? null,
      photoFileId: c.photoFileId ?? null,
      bioId: c.bioId ?? null,
      bioEn: c.bioEn ?? null,
    };
  });

  return {
    sources: PHASE6_2_SOURCES,
    categories: PHASE6_2_CATEGORIES,
    contributors,
    crafts,
    motifs,
    cultures,
    history,
    entitySources,
  };
}

function validateDataset(dataset, tableMap) {
  const errors = [];
  const sourceIds = new Set(dataset.sources.map((s) => s.$id));
  const seenIds = new Map();

  function validateRow(tableId, row) {
    if (!row.$id || typeof row.$id !== 'string' || row.$id.length > 36) {
      errors.push(`[${tableId}] Invalid $id length: "${row.$id}" (${row.$id?.length})`);
    }
    const perTable = seenIds.get(tableId) || new Set();
    if (perTable.has(row.$id)) {
      errors.push(`[${tableId}] Duplicate $id: ${row.$id}`);
    }
    perTable.add(row.$id);
    seenIds.set(tableId, perTable);

    const tableDef = tableMap.get(tableId);
    if (!tableDef) {
      errors.push(`Missing table definition in appwrite.config.json: ${tableId}`);
      return;
    }
    for (const col of tableDef.columns || []) {
      const val = row[col.key];
      if (col.required && (val === undefined || val === null || val === '')) {
        errors.push(`[${tableId}:${row.$id}] Missing required field "${col.key}"`);
        continue;
      }
      if (val === undefined || val === null) continue;
      if (col.type === 'string' && typeof val === 'string') {
        if (col.format === 'enum' && Array.isArray(col.elements) && !col.elements.includes(val)) {
          errors.push(`[${tableId}:${row.$id}] Invalid enum "${col.key}" = "${val}"`);
        }
        if (col.size && val.length > col.size) {
          errors.push(`[${tableId}:${row.$id}] "${col.key}" exceeds max size ${col.size} (len=${val.length})`);
        }
        if (val.includes('\u2014')) {
          errors.push(`[${tableId}:${row.$id}] Em-dash detected in "${col.key}"`);
        }
      }
      if (col.type === 'mediumtext' && typeof val === 'string' && val.includes('\u2014')) {
        errors.push(`[${tableId}:${row.$id}] Em-dash detected in "${col.key}"`);
      }
    }
  }

  for (const s of dataset.sources) validateRow('sources', s);
  for (const c of dataset.categories) validateRow('categories', c);
  for (const c of dataset.contributors) validateRow('contributors', c);

  const checkBilingualAndStatus = (tableId, transTableId, fkField, items) => {
    for (const item of items) {
      validateRow(tableId, item.row);
      if (item.row.status === 'published') {
        errors.push(`[${tableId}:${item.row.$id}] Phase 6.2 item must not be pre-published`);
      }
      const locales = new Set(item.translations.map((t) => t.locale));
      if (!locales.has('id') || !locales.has('en')) {
        errors.push(`[${tableId}:${item.row.$id}] Missing id/en bilingual translation`);
      }
      for (const tr of item.translations) {
        if (!tr[fkField]) errors.push(`[${transTableId}] Missing ${fkField}`);
        validateRow(transTableId, tr);
      }
    }
  };

  checkBilingualAndStatus('crafts', 'craft_translations', 'craftId', dataset.crafts);
  checkBilingualAndStatus('weaving_motifs', 'motif_translations', 'motifId', dataset.motifs);
  checkBilingualAndStatus('cultures', 'culture_translations', 'cultureId', dataset.cultures);
  checkBilingualAndStatus('village_history', 'history_translations', 'historyId', dataset.history);

  const entitiesWithSources = new Set();
  for (const link of dataset.entitySources) {
    validateRow('entity_sources', link);
    if (!sourceIds.has(link.sourceId)) {
      errors.push(`[entity_sources:${link.$id}] Unknown sourceId "${link.sourceId}"`);
    }
    entitiesWithSources.add(`${link.entityType}:${link.entityId}`);
  }

  for (const c of dataset.contributors) {
    if (!entitiesWithSources.has(`contributor:${c.$id}`)) {
      errors.push(`[contributors:${c.$id}] Missing source attribution link`);
    }
  }
  for (const c of dataset.crafts) {
    if (!entitiesWithSources.has(`craft:${c.row.$id}`)) {
      errors.push(`[crafts:${c.row.$id}] Missing source attribution link`);
    }
  }
  for (const m of dataset.motifs) {
    if (!entitiesWithSources.has(`motif:${m.row.$id}`)) {
      errors.push(`[weaving_motifs:${m.row.$id}] Missing source attribution link`);
    }
  }
  for (const c of dataset.cultures) {
    if (!entitiesWithSources.has(`culture:${c.row.$id}`)) {
      errors.push(`[cultures:${c.row.$id}] Missing source attribution link`);
    }
  }
  for (const h of dataset.history) {
    if (!entitiesWithSources.has(`history:${h.row.$id}`)) {
      errors.push(`[village_history:${h.row.$id}] Missing source attribution link`);
    }
  }

  return errors;
}

let cachedCliInvoker = null;

function resolveAppwriteCli() {
  if (cachedCliInvoker) return cachedCliInvoker;

  const envBin = process.env.APPWRITE_CLI_BIN;
  if (envBin && fs.existsSync(envBin)) {
    cachedCliInvoker = { cmd: envBin, prefix: [] };
    return cachedCliInvoker;
  }

  const candidates = [];
  if (process.env.LOCALAPPDATA) {
    const npxRoot = path.join(process.env.LOCALAPPDATA, 'npm-cache', '_npx');
    if (fs.existsSync(npxRoot)) {
      for (const dir of fs.readdirSync(npxRoot)) {
        candidates.push(path.join(npxRoot, dir, 'node_modules', 'appwrite-cli-win-x64', 'bin', 'appwrite.exe'));
        candidates.push(path.join(npxRoot, dir, 'node_modules', 'appwrite-cli', 'bin', 'appwrite.exe'));
      }
    }
  }
  if (process.env.HOME) {
    const unixNpx = path.join(process.env.HOME, '.npm', '_npx');
    if (fs.existsSync(unixNpx)) {
      for (const dir of fs.readdirSync(unixNpx)) {
        candidates.push(path.join(unixNpx, dir, 'node_modules', '.bin', 'appwrite'));
      }
    }
  }

  for (const binPath of candidates) {
    if (fs.existsSync(binPath)) {
      cachedCliInvoker = { cmd: binPath, prefix: [] };
      return cachedCliInvoker;
    }
  }

  cachedCliInvoker = { cmd: process.platform === 'win32' ? 'npx.cmd' : 'npx', prefix: ['--yes', 'appwrite-cli'] };
  return cachedCliInvoker;
}

function parseCliJsonOutput(rawText) {
  const trimmed = (rawText || '').trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    const firstBrace = trimmed.search(/[{[]/);
    if (firstBrace >= 0) {
      return JSON.parse(trimmed.slice(firstBrace));
    }
    return { raw: trimmed };
  }
}

function execAppwriteCli(cliArgs) {
  const invoker = resolveAppwriteCli();
  const fullArgs = [
    ...invoker.prefix,
    ...cliArgs,
    '--config-file',
    path.join(ROOT_DIR, 'appwrite.config.json'),
    '--json',
    '--force',
  ];
  try {
    const stdout = execFileSync(invoker.cmd, fullArgs, {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      shell: false,
      maxBuffer: 10 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return parseCliJsonOutput(stdout);
  } catch (err) {
    const stderr = (err.stderr || '').toString();
    const stdout = (err.stdout || '').toString();
    const combined = `${stderr}\n${stdout}\n${err.message || ''}`.trim();
    const wrapped = new Error(`Appwrite CLI ${cliArgs.slice(0, 2).join(' ')} failed: ${combined}`);
    if (/could not be found|not[_\s-]?found|\b404\b/i.test(combined)) {
      wrapped.status = 404;
    }
    throw wrapped;
  }
}

function buildCliCommandFromRequest(method, apiPath, body) {
  const base = `/tablesdb/${DATABASE_ID}/tables`;
  if (apiPath === base && method === 'POST') {
    const argsList = [
      'tables-db',
      'create-table',
      '--database-id',
      DATABASE_ID,
      '--table-id',
      body.tableId,
      '--name',
      body.name,
    ];
    if (body.enabled !== false) argsList.push('--enabled');
    if (body.rowSecurity) argsList.push('--row-security');
    for (const perm of body.permissions || []) {
      argsList.push('--permissions', perm);
    }
    return argsList;
  }

  const tableMatch = apiPath.match(new RegExp(`^${base}/([^/]+)$`));
  if (tableMatch) {
    const tableId = decodeURIComponent(tableMatch[1]);
    if (method === 'GET') {
      return ['tables-db', 'get-table', '--database-id', DATABASE_ID, '--table-id', tableId];
    }
    if (method === 'DELETE') {
      return ['tables-db', 'delete-table', '--database-id', DATABASE_ID, '--table-id', tableId];
    }
  }

  const colListMatch = apiPath.match(new RegExp(`^${base}/([^/]+)/columns$`));
  if (colListMatch && method === 'GET') {
    return ['tables-db', 'list-columns', '--database-id', DATABASE_ID, '--table-id', decodeURIComponent(colListMatch[1]), '--limit', '100'];
  }

  const colCreateMatch = apiPath.match(new RegExp(`^${base}/([^/]+)/columns/([^/]+)$`));
  if (colCreateMatch && method === 'POST') {
    const tableId = decodeURIComponent(colCreateMatch[1]);
    const colType = decodeURIComponent(colCreateMatch[2]);
    const cmdMap = {
      string: 'create-string-column',
      enum: 'create-enum-column',
      integer: 'create-integer-column',
      boolean: 'create-boolean-column',
      mediumtext: 'create-mediumtext-column',
    };
    const subCmd = cmdMap[colType];
    if (!subCmd) throw new Error(`Unsupported CLI column type: ${colType}`);
    const argsList = [
      'tables-db',
      subCmd,
      '--database-id',
      DATABASE_ID,
      '--table-id',
      tableId,
      '--key',
      body.key,
      `--required=${Boolean(body.required)}`,
    ];
    if (body.array) argsList.push('--array=true');
    if (body.default !== undefined && body.default !== null && !body.required) {
      argsList.push('--xdefault', String(body.default));
    }
    if (colType === 'string') {
      argsList.push('--size', String(body.size));
      if (body.encrypt) argsList.push('--encrypt');
    } else if (colType === 'enum') {
      for (const el of body.elements || []) {
        argsList.push('--elements', el);
      }
    } else if (colType === 'integer') {
      if (body.min !== undefined && Number.isSafeInteger(body.min) && Math.abs(body.min) <= 9_000_000_000_000_000) {
        argsList.push('--min', String(body.min));
      }
      if (body.max !== undefined && Number.isSafeInteger(body.max) && Math.abs(body.max) <= 9_000_000_000_000_000) {
        argsList.push('--max', String(body.max));
      }
    }
    return argsList;
  }

  const idxMatch = apiPath.match(new RegExp(`^${base}/([^/]+)/indexes$`));
  if (idxMatch) {
    const tableId = decodeURIComponent(idxMatch[1]);
    if (method === 'GET') {
      return ['tables-db', 'list-indexes', '--database-id', DATABASE_ID, '--table-id', tableId, '--limit', '100'];
    }
    if (method === 'POST') {
      const argsList = [
        'tables-db',
        'create-index',
        '--database-id',
        DATABASE_ID,
        '--table-id',
        tableId,
        '--key',
        body.key,
        '--type',
        body.type,
      ];
      for (const col of body.columns || []) argsList.push('--columns', col);
      for (const ord of body.orders || []) argsList.push('--orders', ord);
      return argsList;
    }
  }

  const rowsListMatch = apiPath.match(new RegExp(`^${base}/([^/]+)/rows(?:\\?(.*))?$`));
  if (rowsListMatch && method === 'GET') {
    const tableId = decodeURIComponent(rowsListMatch[1]);
    const params = new URLSearchParams(rowsListMatch[2] || '');
    const argsList = ['tables-db', 'list-rows', '--database-id', DATABASE_ID, '--table-id', tableId, '--limit', params.get('limit') || '100', '--select', '$id'];
    if (params.get('cursorAfter')) {
      argsList.push('--cursor-after', params.get('cursorAfter'));
    }
    return argsList;
  }
  if (rowsListMatch && method === 'POST') {
    return [
      'tables-db',
      'create-row',
      '--database-id',
      DATABASE_ID,
      '--table-id',
      decodeURIComponent(rowsListMatch[1]),
      '--row-id',
      body.rowId,
      '--data',
      JSON.stringify(body.data),
    ];
  }

  const rowMatch = apiPath.match(new RegExp(`^${base}/([^/]+)/rows/([^/]+)$`));
  if (rowMatch) {
    const tableId = decodeURIComponent(rowMatch[1]);
    const rowId = decodeURIComponent(rowMatch[2]);
    if (method === 'GET') {
      return ['tables-db', 'get-row', '--database-id', DATABASE_ID, '--table-id', tableId, '--row-id', rowId];
    }
    if (method === 'PATCH') {
      return ['tables-db', 'update-row', '--database-id', DATABASE_ID, '--table-id', tableId, '--row-id', rowId, '--data', JSON.stringify(body.data)];
    }
    if (method === 'DELETE') {
      return ['tables-db', 'delete-row', '--database-id', DATABASE_ID, '--table-id', tableId, '--row-id', rowId];
    }
  }

  throw new Error(`Unsupported CLI fallback route: ${method} ${apiPath}`);
}

async function appwriteRequest(method, apiPath, body) {
  if (USE_CLI) {
    const cliArgs = buildCliCommandFromRequest(method, apiPath, body);
    return execAppwriteCli(cliArgs);
  }

  const res = await fetch(`${ENDPOINT}${apiPath}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Appwrite-Project': PROJECT_ID,
      'X-Appwrite-Key': API_KEY,
      'X-Appwrite-Response-Format': '2.7.2',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { message: text };
  }

  if (!res.ok) {
    const err = new Error(`Appwrite ${method} ${apiPath} -> ${res.status}: ${json?.message || text}`);
    err.status = res.status;
    err.body = json;
    throw err;
  }
  return json;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForColumnsAvailable(tableId, expectedKeys) {
  const pendingKeys = new Set(expectedKeys);
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    const res = await appwriteRequest('GET', `/tablesdb/${DATABASE_ID}/tables/${tableId}/columns`);
    const cols = res?.columns || res?.attributes || [];
    const byKey = new Map(cols.map((c) => [c.key, c]));
    let allReady = true;
    for (const key of pendingKeys) {
      const col = byKey.get(key);
      if (!col || col.status !== 'available') {
        if (col?.status === 'failed' || col?.status === 'stuck') {
          throw new Error(`Column ${tableId}.${key} entered status ${col.status}: ${col.error || 'unknown'}`);
        }
        allReady = false;
        break;
      }
    }
    if (allReady) return;
    await sleep(1200);
  }
  throw new Error(`Timed out waiting for columns on ${tableId} to become available`);
}

async function waitForIndexesAvailable(tableId, expectedKeys) {
  if (expectedKeys.length === 0) return;
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    const res = await appwriteRequest('GET', `/tablesdb/${DATABASE_ID}/tables/${tableId}/indexes`);
    const idxs = res?.indexes || [];
    const byKey = new Map(idxs.map((i) => [i.key, i]));
    let allReady = true;
    for (const key of expectedKeys) {
      const idx = byKey.get(key);
      if (!idx || idx.status !== 'available') {
        if (idx?.status === 'failed' || idx?.status === 'stuck') {
          throw new Error(`Index ${tableId}.${key} entered status ${idx.status}: ${idx.error || 'unknown'}`);
        }
        allReady = false;
        break;
      }
    }
    if (allReady) return;
    await sleep(1200);
  }
  throw new Error(`Timed out waiting for indexes on ${tableId} to become available`);
}

async function ensureTableSchema(tableDef) {
  const tableId = tableDef.$id;
  let exists = true;
  try {
    await appwriteRequest('GET', `/tablesdb/${DATABASE_ID}/tables/${tableId}`);
    console.log(`[migrate] Table exists: ${tableId}`);
  } catch (err) {
    if (err.status === 404) exists = false;
    else throw err;
  }

  if (!exists) {
    await appwriteRequest('POST', `/tablesdb/${DATABASE_ID}/tables`, {
      tableId,
      name: tableDef.name,
      permissions: tableDef.$permissions || [],
      rowSecurity: Boolean(tableDef.rowSecurity),
      enabled: tableDef.enabled !== false,
    });
    console.log(`[migrate] Created table: ${tableId}`);
  }

  const existingColsRes = await appwriteRequest('GET', `/tablesdb/${DATABASE_ID}/tables/${tableId}/columns`);
  const existingCols = new Set((existingColsRes.columns || existingColsRes.attributes || []).map((c) => c.key));

  for (const col of tableDef.columns || []) {
    if (existingCols.has(col.key)) continue;
    const isEnum = col.type === 'string' && col.format === 'enum';
    const colTypePath = isEnum ? 'enum' : col.type;
    const payload = {
      key: col.key,
      required: Boolean(col.required),
      array: Boolean(col.array),
    };
    if (col.default !== undefined && col.default !== null && !col.required) {
      payload.default = col.default;
    }
    if (isEnum) {
      payload.elements = col.elements;
    } else if (col.type === 'string') {
      payload.size = col.size;
      payload.encrypt = Boolean(col.encrypt);
    } else if (col.type === 'integer') {
      if (col.min !== undefined) payload.min = col.min;
      if (col.max !== undefined) payload.max = col.max;
    }

    await appwriteRequest('POST', `/tablesdb/${DATABASE_ID}/tables/${tableId}/columns/${colTypePath}`, payload);
    console.log(`[migrate] Added column ${tableId}.${col.key} (${colTypePath})`);
  }

  await waitForColumnsAvailable(
    tableId,
    (tableDef.columns || []).map((c) => c.key),
  );

  const existingIdxRes = await appwriteRequest('GET', `/tablesdb/${DATABASE_ID}/tables/${tableId}/indexes`);
  const existingIdx = new Set((existingIdxRes.indexes || []).map((i) => i.key));

  for (const idx of tableDef.indexes || []) {
    if (existingIdx.has(idx.key)) continue;
    await appwriteRequest('POST', `/tablesdb/${DATABASE_ID}/tables/${tableId}/indexes`, {
      key: idx.key,
      type: idx.type,
      columns: idx.columns,
      orders: idx.orders,
    });
    console.log(`[migrate] Added index ${tableId}.${idx.key}`);
  }

  await waitForIndexesAvailable(
    tableId,
    (tableDef.indexes || []).map((i) => i.key),
  );
}

async function fetchExistingRowIds(tableId) {
  const ids = new Set();
  let cursorAfter = null;
  for (;;) {
    const qs = cursorAfter ? `limit=100&cursorAfter=${encodeURIComponent(cursorAfter)}` : 'limit=100';
    const res = await appwriteRequest('GET', `/tablesdb/${DATABASE_ID}/tables/${tableId}/rows?${qs}`);
    const rows = res?.rows || res?.documents || [];
    for (const r of rows) {
      if (r?.$id) ids.add(r.$id);
    }
    if (rows.length < 100) break;
    cursorAfter = rows[rows.length - 1].$id;
  }
  return ids;
}

async function upsertRow(tableId, row, knownIds) {
  const { $id, ...data } = row;
  if (knownIds) {
    if (knownIds.has($id)) {
      await appwriteRequest('PATCH', `/tablesdb/${DATABASE_ID}/tables/${tableId}/rows/${$id}`, { data });
      return 'updated';
    }
    await appwriteRequest('POST', `/tablesdb/${DATABASE_ID}/tables/${tableId}/rows`, {
      rowId: $id,
      data,
    });
    knownIds.add($id);
    return 'created';
  }
  try {
    await appwriteRequest('GET', `/tablesdb/${DATABASE_ID}/tables/${tableId}/rows/${$id}`);
    await appwriteRequest('PATCH', `/tablesdb/${DATABASE_ID}/tables/${tableId}/rows/${$id}`, { data });
    return 'updated';
  } catch (err) {
    if (err.status !== 404) throw err;
    await appwriteRequest('POST', `/tablesdb/${DATABASE_ID}/tables/${tableId}/rows`, {
      rowId: $id,
      data,
    });
    return 'created';
  }
}

async function ensureCategorySafe(cat, knownIds) {
  if (!cat.$id.startsWith('p62-')) {
    if (knownIds && knownIds.has(cat.$id)) return 'preserved_existing';
    try {
      await appwriteRequest('GET', `/tablesdb/${DATABASE_ID}/tables/categories/rows/${cat.$id}`);
      return 'preserved_existing';
    } catch (err) {
      if (err.status !== 404) throw err;
    }
  }
  return upsertRow('categories', cat, knownIds);
}

async function deleteP62Row(tableId, rowId) {
  if (!rowId.startsWith('p62-')) return 'skipped_non_p62';
  try {
    await appwriteRequest('DELETE', `/tablesdb/${DATABASE_ID}/tables/${tableId}/rows/${rowId}`);
    return 'deleted';
  } catch (err) {
    if (err.status === 404) return 'not_found';
    throw err;
  }
}

async function runSeed(dataset) {
  const stats = { created: 0, updated: 0, preserved: 0 };
  const track = (result) => {
    if (result === 'created') stats.created += 1;
    else if (result === 'updated') stats.updated += 1;
    else stats.preserved += 1;
  };

  const tables = [
    'sources',
    'categories',
    'contributors',
    'crafts',
    'craft_translations',
    'weaving_motifs',
    'motif_translations',
    'cultures',
    'culture_translations',
    'village_history',
    'history_translations',
    'entity_sources',
  ];
  const existingByTable = new Map();
  for (const t of tables) {
    existingByTable.set(t, await fetchExistingRowIds(t));
  }

  for (const src of dataset.sources) track(await upsertRow('sources', src, existingByTable.get('sources')));
  console.log('[seed] sources synced:', stats);

  for (const cat of dataset.categories) track(await ensureCategorySafe(cat, existingByTable.get('categories')));
  for (const contrib of dataset.contributors) track(await upsertRow('contributors', contrib, existingByTable.get('contributors')));
  console.log('[seed] categories & contributors synced:', stats);

  for (const item of dataset.crafts) {
    track(await upsertRow('crafts', item.row, existingByTable.get('crafts')));
    for (const tr of item.translations) track(await upsertRow('craft_translations', tr, existingByTable.get('craft_translations')));
  }
  console.log('[seed] crafts & translations synced:', stats);

  for (const item of dataset.motifs) {
    track(await upsertRow('weaving_motifs', item.row, existingByTable.get('weaving_motifs')));
    for (const tr of item.translations) track(await upsertRow('motif_translations', tr, existingByTable.get('motif_translations')));
  }
  console.log('[seed] motifs & translations synced:', stats);

  for (const item of dataset.cultures) {
    track(await upsertRow('cultures', item.row, existingByTable.get('cultures')));
    for (const tr of item.translations) track(await upsertRow('culture_translations', tr, existingByTable.get('culture_translations')));
  }
  console.log('[seed] cultures & translations synced:', stats);

  for (const item of dataset.history) {
    track(await upsertRow('village_history', item.row, existingByTable.get('village_history')));
    for (const tr of item.translations) track(await upsertRow('history_translations', tr, existingByTable.get('history_translations')));
  }
  console.log('[seed] history & translations synced:', stats);

  for (const link of dataset.entitySources) {
    track(await upsertRow('entity_sources', link, existingByTable.get('entity_sources')));
  }

  console.log('[seed] Completed:', stats);
}

async function runRollback(dataset) {
  let deleted = 0;
  const del = async (tableId, rowId) => {
    const res = await deleteP62Row(tableId, rowId);
    if (res === 'deleted') deleted += 1;
  };

  for (const link of dataset.entitySources) await del('entity_sources', link.$id);
  for (const item of dataset.history) {
    for (const tr of item.translations) await del('history_translations', tr.$id);
    await del('village_history', item.row.$id);
  }
  for (const item of dataset.cultures) {
    for (const tr of item.translations) await del('culture_translations', tr.$id);
    await del('cultures', item.row.$id);
  }
  for (const item of dataset.motifs) {
    for (const tr of item.translations) await del('motif_translations', tr.$id);
    await del('weaving_motifs', item.row.$id);
  }
  for (const item of dataset.crafts) {
    for (const tr of item.translations) await del('craft_translations', tr.$id);
    await del('crafts', item.row.$id);
  }
  for (const contrib of dataset.contributors) await del('contributors', contrib.$id);
  for (const cat of dataset.categories) await del('categories', cat.$id);
  for (const src of dataset.sources) await del('sources', src.$id);

  if (DROP_TABLES) {
    for (const tableId of ['entity_sources', 'sources']) {
      try {
        await appwriteRequest('DELETE', `/tablesdb/${DATABASE_ID}/tables/${tableId}`);
        console.log(`[rollback] Dropped table: ${tableId}`);
      } catch (err) {
        if (err.status !== 404) throw err;
      }
    }
  }

  console.log(`[rollback] Removed ${deleted} Phase 6.2 records. Pre-existing records untouched.`);
}

async function main() {
  const tableMap = loadAppwriteSchema();
  const dataset = buildNormalizedDataset();
  const validationErrors = validateDataset(dataset, tableMap);

  if (validationErrors.length > 0) {
    console.error('[validate] Failed with errors:');
    for (const err of validationErrors) console.error(' -', err);
    process.exit(1);
  }

  console.log('[validate] Passed all checks:', {
    sources: dataset.sources.length,
    categories: dataset.categories.length,
    contributors: dataset.contributors.length,
    crafts: dataset.crafts.length,
    motifs: dataset.motifs.length,
    cultures: dataset.cultures.length,
    history: dataset.history.length,
    entitySources: dataset.entitySources.length,
  });

  if (DRY_RUN) {
    console.log('[dry-run] No network calls made.');
    return;
  }

  if (!API_KEY && !USE_CLI) {
    console.error('[error] APPWRITE_API_KEY or --use-cli is required for live migration, seeding, or rollback.');
    process.exit(2);
  }
  if (USE_CLI && !API_KEY) {
    const cli = resolveAppwriteCli();
    console.log(`[transport] Using Appwrite CLI (${path.basename(cli.cmd)})`);
  }

  if (ROLLBACK) {
    await runRollback(dataset);
    return;
  }

  if (!SEED_ONLY) {
    for (const tableId of ['sources', 'entity_sources']) {
      const def = tableMap.get(tableId);
      if (!def) throw new Error(`Missing ${tableId} in appwrite.config.json`);
      await ensureTableSchema(def);
    }
  }

  if (!MIGRATE_ONLY) {
    await runSeed(dataset);
  }
}

main().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});
