# Phase 6.2 Rollout, Verification & Rollback Runbook

**Project:** Museum Digital Pringgasela Selatan  
**Database:** Appwrite Cloud Singapore (`museum_digital`, project `6affdaa0003c416ecdb0`)  
**Scope:** Research-based cultural heritage expansion, source attribution (`sources` + `entity_sources`), CMS verification workflow, and public archival presentation.

## 1. Local Verification Completed

Run the offline schema validation, TypeScript/Vite production build, and public API/editorial suite:

```powershell
npx tsc -b
npm run build
node scripts/phase6_2_migrate_and_seed.mjs --dry-run
node scripts/verify_phase6_2.mjs
```

Verified locally:
- `sources` (8 primary records), `categories` (9 categories, preserving existing `cat-tenun`), `contributors` (5 profiles), `crafts` (4 collections), `weaving_motifs` (13 documented motifs), `cultures` (10 collections & heritage places), `village_history` (2 eras), and `entity_sources` (62 links) pass all field length, enum, ID (`<= 36` chars), bilingual (`id` + `en`), and editorial checks.
- Uncertain / unconfirmed records (`p62-craft-kayu-timba-gerah`, `p62-cult-musik-klenang`, `p62-cult-zikir-zaman`, `p62-cult-boteng-tunggul`, and regional motifs awaiting local confirmation) remain in `draft`; researched collections awaiting final curator approval remain in `in_review`. Zero Phase 6.2 rows are pre-published.
- `functions/museum-public-api/src/main.js` strips internal keys (`createdById`, `reviewedById`), blocks `draft`/`in_review` rows, attaches whitelisted `.sources`, exposes `/sources`, supports `?category=` on `/cultures`, and degrades to `sources: []` if Appwrite tables are not yet migrated.

## 2. Live Appwrite Schema Migration & Idempotent Seed

Requires an Appwrite API Key with `databases.read`, `databases.write`, `tables.read`, `tables.write`, `columns.write`, `indexes.write`, `rows.read`, `rows.write` scopes. Set `APPWRITE_API_KEY` only in your operator shell (never commit or embed in frontend `.env` files):

```powershell
$env:APPWRITE_API_KEY = "<your-server-api-key>"

# 1. Inspect offline first
node scripts/phase6_2_migrate_and_seed.mjs --dry-run

# 2. Apply schema migration for `sources` and `entity_sources`
node scripts/phase6_2_migrate_and_seed.mjs --migrate-only

# 3. Seed Phase 6.2 `p62-*` rows (preserves all existing non-`p62-` records)
node scripts/phase6_2_migrate_and_seed.mjs --seed-only
```

To redeploy `museum-public-api` with the updated `/sources`, category filtering, and `.sources` resolution:

```powershell
appwrite push functions --function-id museum-public-api
```

## 3. Rollback Procedure

Remove all `p62-*` rows cleanly while leaving all pre-Phase-6.2 museum records intact:

```powershell
$env:APPWRITE_API_KEY = "<your-server-api-key>"
node scripts/phase6_2_migrate_and_seed.mjs --rollback
```

To also remove the `entity_sources` and `sources` tables:

```powershell
node scripts/phase6_2_migrate_and_seed.mjs --rollback --drop-tables
```

## 4. Vercel Preview Deployment (Not Production)

This workspace is pre-linked to the Vercel project via `.vercel/project.json`:
- **Team:** `kosmataram` (`team_28YDdokS5DacSfD2jEmnVYGp`)
- **Project:** `museum-digital-pringgasela-selatan` (`prj_BdQiNNnA84d9Kcof9VQzkcmxtPWk`, framework: `vite`, Node `26.x`, SSO protection enabled for previews)
- **Current Production Baseline (untouched):** `dpl_LLp6dYfgJyhhAyCX4gp2tyb74cV9` (`museum-digital-pringgasela-selatan-a7uw33k6m-kosmataram.vercel.app`)

Sign in with Vercel CLI once (or provide `VERCEL_TOKEN`) and deploy only a **Preview** build (do not pass `--prod`):

```powershell
npx vercel login
npx vercel deploy
```

Inspect the returned Preview URL for public routing, ID/EN toggle, `in_review`/`draft` visibility gates, and admin RBAC before considering any production promotion.
