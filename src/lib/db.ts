import { Pool } from 'pg';
import type { PageState, Section, SiteSettings } from './types';
import { DEFAULT_SETTINGS, seedPage } from './defaults';

const g = globalThis as unknown as { __pgPool?: Pool; __schemaReady?: Promise<void> };

export function pool(): Pool {
  if (!g.__pgPool) {
    g.__pgPool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgres://kyniem:kyniem_secret@localhost:5432/kyniem',
      max: 10,
    });
  }
  return g.__pgPool;
}

async function initSchema() {
  const db = pool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS settings (
      id INT PRIMARY KEY DEFAULT 1,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS sections (
      id TEXT PRIMARY KEY,
      position INT NOT NULL,
      type TEXT NOT NULL,
      variant TEXT NOT NULL,
      visible BOOLEAN NOT NULL DEFAULT TRUE,
      data JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    ALTER TABLE sections ADD COLUMN IF NOT EXISTS page_slug TEXT NOT NULL DEFAULT '';
    CREATE TABLE IF NOT EXISTS pages (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      position INT NOT NULL DEFAULT 0,
      in_menu BOOLEAN NOT NULL DEFAULT TRUE
    );
    INSERT INTO pages (slug, title, position) VALUES ('', 'Trang chủ', 0) ON CONFLICT DO NOTHING;
    CREATE TABLE IF NOT EXISTS media (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      mime TEXT NOT NULL,
      size INT NOT NULL,
      bytes BYTEA NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    ALTER TABLE media ADD COLUMN IF NOT EXISTS drive_id TEXT;
    ALTER TABLE media ADD COLUMN IF NOT EXISTS preview_status TEXT;
    ALTER TABLE media ADD COLUMN IF NOT EXISTS preview_drive_id TEXT;
    ALTER TABLE media ADD COLUMN IF NOT EXISTS preview_error TEXT;
    ALTER TABLE media ADD COLUMN IF NOT EXISTS preview_at TIMESTAMPTZ;
    ALTER TABLE media ADD COLUMN IF NOT EXISTS preview_progress INT;
    ALTER TABLE media ADD COLUMN IF NOT EXISTS preview_step TEXT;
    ALTER TABLE media ADD COLUMN IF NOT EXISTS thumb BYTEA;
    CREATE TABLE IF NOT EXISTS rooms (
      code TEXT PRIMARY KEY,
      game TEXT NOT NULL,
      state JSONB NOT NULL,
      names TEXT[] NOT NULL,
      tokens TEXT[] NOT NULL,
      v INT NOT NULL DEFAULT 1,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  const { rowCount } = await db.query('SELECT 1 FROM settings WHERE id = 1');
  if (!rowCount) {
    const seed = seedPage();
    await savePage(seed, '', true);
  }
}

export function ensureSchema() {
  if (!g.__schemaReady) {
    g.__schemaReady = initSchema().catch((e) => {
      g.__schemaReady = undefined;
      throw e;
    });
  }
  return g.__schemaReady;
}

export async function loadPage(includeHidden = true, slug = ''): Promise<PageState> {
  await ensureSchema();
  const db = pool();
  const s = await db.query('SELECT data FROM settings WHERE id = 1');
  const settings: SiteSettings = { ...DEFAULT_SETTINGS, ...(s.rows[0]?.data ?? {}) };
  const r = await db.query(
    `SELECT id, type, variant, visible, data FROM sections WHERE page_slug = $1 ${includeHidden ? '' : 'AND visible'} ORDER BY position`,
    [slug],
  );
  return { settings, sections: r.rows as Section[] };
}

export async function savePage(state: PageState, slug = '', skipEnsure = false) {
  if (!skipEnsure) await ensureSchema();
  const client = await pool().connect();
  try {
    await client.query('BEGIN');
    await client.query(
      `INSERT INTO settings (id, data, updated_at) VALUES (1, $1, now())
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
      [JSON.stringify(state.settings)],
    );
    await client.query('DELETE FROM sections WHERE page_slug = $1', [slug]);
    for (let i = 0; i < state.sections.length; i++) {
      const sec = state.sections[i];
      await client.query(
        `INSERT INTO sections (id, position, type, variant, visible, data, page_slug) VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (id) DO UPDATE SET position=EXCLUDED.position, type=EXCLUDED.type, variant=EXCLUDED.variant,
           visible=EXCLUDED.visible, data=EXCLUDED.data, page_slug=EXCLUDED.page_slug, updated_at=now()`,
        [String(sec.id), i, sec.type, sec.variant, sec.visible !== false, JSON.stringify(sec.data ?? {}), slug],
      );
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

/* ---------- Trang con ---------- */
export interface PageInfo { slug: string; title: string; in_menu: boolean }

export async function listPages(): Promise<PageInfo[]> {
  await ensureSchema();
  const r = await pool().query('SELECT slug, title, in_menu FROM pages ORDER BY position, slug');
  return r.rows;
}

export async function getPage(slug: string): Promise<PageInfo | null> {
  await ensureSchema();
  const r = await pool().query('SELECT slug, title, in_menu FROM pages WHERE slug = $1', [slug]);
  return r.rows[0] ?? null;
}

export async function createPage(slug: string, title: string, sections: Section[]) {
  await ensureSchema();
  const client = await pool().connect();
  try {
    await client.query('BEGIN');
    await client.query(
      'INSERT INTO pages (slug, title, position) VALUES ($1, $2, (SELECT COALESCE(MAX(position), 0) + 1 FROM pages))',
      [slug, title],
    );
    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      await client.query(
        'INSERT INTO sections (id, position, type, variant, visible, data, page_slug) VALUES ($1,$2,$3,$4,TRUE,$5,$6)',
        [sec.id, i, sec.type, sec.variant, JSON.stringify(sec.data ?? {}), slug],
      );
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

export async function updatePage(slug: string, patch: { title?: string; in_menu?: boolean }) {
  await ensureSchema();
  await pool().query(
    'UPDATE pages SET title = COALESCE($2, title), in_menu = COALESCE($3, in_menu) WHERE slug = $1',
    [slug, patch.title ?? null, patch.in_menu ?? null],
  );
}

export async function deletePage(slug: string) {
  await ensureSchema();
  if (!slug) return;
  await pool().query('DELETE FROM sections WHERE page_slug = $1', [slug]);
  await pool().query('DELETE FROM pages WHERE slug = $1', [slug]);
}

/** Thêm một section vào cuối trang (trước phần Lời kết nếu trang đang kết thúc bằng Lời kết). */
export async function appendSection(slug: string, sec: Section) {
  await ensureSchema();
  const client = await pool().connect();
  try {
    await client.query('BEGIN');
    const r = await client.query('SELECT type FROM sections WHERE page_slug = $1 ORDER BY position', [slug]);
    let at = r.rowCount ?? 0;
    if (at > 0 && r.rows[at - 1].type === 'footer' && sec.type !== 'footer') at -= 1;
    await client.query('UPDATE sections SET position = position + 1 WHERE page_slug = $1 AND position >= $2', [slug, at]);
    await client.query(
      'INSERT INTO sections (id, position, type, variant, visible, data, page_slug) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [sec.id, at, sec.type, sec.variant, sec.visible !== false, JSON.stringify(sec.data ?? {}), slug],
    );
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}
