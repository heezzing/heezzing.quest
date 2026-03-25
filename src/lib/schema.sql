-- ============================================================
-- heezzing.quest DB Schema (Turso / SQLite)
-- ============================================================

-- 프로필 (1개 고정)
CREATE TABLE IF NOT EXISTS profile (
  id          INTEGER PRIMARY KEY DEFAULT 1,
  name        TEXT NOT NULL DEFAULT '',
  intro       TEXT NOT NULL DEFAULT '',
  email       TEXT NOT NULL DEFAULT '',
  github      TEXT NOT NULL DEFAULT '',
  about       TEXT NOT NULL DEFAULT '',
  avatar_url  TEXT NOT NULL DEFAULT '',
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 기본 프로필 데이터 삽입
INSERT OR IGNORE INTO profile (id) VALUES (1);

-- 운동 기록
CREATE TABLE IF NOT EXISTS workout_posts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  date        TEXT NOT NULL UNIQUE, -- YYYY-MM-DD
  content     TEXT NOT NULL,
  image_url   TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 포트폴리오
CREATE TABLE IF NOT EXISTS portfolio_posts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url   TEXT,
  tech_stack  TEXT NOT NULL DEFAULT '[]', -- JSON array string
  github_url  TEXT,
  demo_url    TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 스터디 태스크
CREATE TABLE IF NOT EXISTS study_tasks (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'TODO' CHECK (status IN ('TODO', 'ING', 'FINISH')),
  date        TEXT NOT NULL, -- YYYY-MM-DD
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
