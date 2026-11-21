-- Content model: fixed categories -> sessions -> photos.
-- Layouts are defined in code; the admin cannot create categories.

CREATE TABLE categories (
  id        TEXT PRIMARY KEY,
  slug      TEXT NOT NULL UNIQUE,
  title     TEXT NOT NULL,
  layout    TEXT NOT NULL,
  position  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE sessions (
  id              TEXT PRIMARY KEY,
  category_id     TEXT NOT NULL REFERENCES categories(id),
  slug            TEXT NOT NULL UNIQUE,
  title           TEXT NOT NULL,
  year            INTEGER,
  description     TEXT,
  tooltip         TEXT,
  cover_photo_id  TEXT,
  position        INTEGER NOT NULL DEFAULT 0,
  published       INTEGER NOT NULL DEFAULT 1 CHECK (published IN (0, 1)),
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX sessions_category_idx ON sessions(category_id, position);

CREATE TABLE photos (
  id           TEXT PRIMARY KEY,
  session_id   TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  storage_key  TEXT NOT NULL UNIQUE,
  width        INTEGER NOT NULL,
  height       INTEGER NOT NULL,
  alt          TEXT NOT NULL DEFAULT '',
  position     INTEGER NOT NULL DEFAULT 0,
  span         INTEGER,
  published    INTEGER NOT NULL DEFAULT 1 CHECK (published IN (0, 1)),
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX photos_session_idx ON photos(session_id, position);

CREATE TABLE site_settings (
  key    TEXT PRIMARY KEY,
  value  TEXT NOT NULL
);
