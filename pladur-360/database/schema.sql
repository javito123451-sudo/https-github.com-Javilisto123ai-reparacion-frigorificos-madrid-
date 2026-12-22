-- PLADUR 360 — esquema PostgreSQL
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'alumno' CHECK (role IN ('administrador','profesor','alumno')),
  active        BOOLEAN NOT NULL DEFAULT TRUE,
  token_version INT NOT NULL DEFAULT 0,
  failed_logins INT NOT NULL DEFAULT 0,
  locked_until  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS courses (
  id          SERIAL PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  title       TEXT NOT NULL,
  subtitle    TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  price_eur   NUMERIC(8,2),
  published   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS modules (
  id          SERIAL PRIMARY KEY,
  course_id   INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  position    INT NOT NULL,
  slug        TEXT NOT NULL,
  title       TEXT NOT NULL,
  summary     TEXT NOT NULL DEFAULT '',
  -- estado editorial: disponible (contenido terminado), borrador (contenido sin revisar), proximamente (solo estructura)
  status      TEXT NOT NULL DEFAULT 'proximamente' CHECK (status IN ('disponible','borrador','proximamente')),
  UNIQUE(course_id, position),
  UNIQUE(course_id, slug)
);

CREATE TABLE IF NOT EXISTS lessons (
  id          SERIAL PRIMARY KEY,
  module_id   INT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  position    INT NOT NULL,
  slug        TEXT NOT NULL,
  title       TEXT NOT NULL,
  duration_min INT,
  level       TEXT NOT NULL DEFAULT 'principiante',
  objectives  JSONB NOT NULL DEFAULT '[]',
  -- bloques de contenido: [{type:'h'|'p'|'list'|'note'|'warning'|'diagram', ...}]
  content     JSONB NOT NULL DEFAULT '[]',
  glossary    JSONB NOT NULL DEFAULT '[]',
  activity    JSONB,
  animation   TEXT,                 -- clave de la animación 3D asociada
  review_status TEXT NOT NULL DEFAULT 'pendiente_revision' CHECK (review_status IN ('pendiente_revision','revisada')),
  published   BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE(module_id, position),
  UNIQUE(module_id, slug)
);

CREATE TABLE IF NOT EXISTS lesson_assets (
  id          SERIAL PRIMARY KEY,
  lesson_id   INT REFERENCES lessons(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL CHECK (kind IN ('pdf','pptx','video','otro')),
  title       TEXT NOT NULL,
  filename    TEXT NOT NULL,
  mime        TEXT NOT NULL,
  size_bytes  BIGINT NOT NULL DEFAULT 0,
  storage_path TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS questions (
  id          SERIAL PRIMARY KEY,
  lesson_id   INT REFERENCES lessons(id) ON DELETE CASCADE,
  module_id   INT REFERENCES modules(id) ON DELETE CASCADE,
  scope       TEXT NOT NULL DEFAULT 'lesson' CHECK (scope IN ('lesson','module_final')),
  position    INT NOT NULL DEFAULT 0,
  type        TEXT NOT NULL CHECK (type IN ('single','tf','match','order','numeric','identify','case')),
  prompt      TEXT NOT NULL,
  -- payload público (opciones, pares, pasos desordenados...) y 'answer' privado (nunca se envía al navegador antes de corregir)
  payload     JSONB NOT NULL,
  answer      JSONB NOT NULL,
  explanation TEXT NOT NULL DEFAULT '',
  review_topic TEXT,
  points      INT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS enrollments (
  id          SERIAL PRIMARY KEY,
  user_id     INT REFERENCES users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  course_id   INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'activa' CHECK (status IN ('activa','revocada','reembolsada')),
  source      TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','registro_abierto','hotmart','hotmart_prueba')),
  external_ref TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(email, course_id)
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id   INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  animation_seen BOOLEAN NOT NULL DEFAULT FALSE,
  reading_done BOOLEAN NOT NULL DEFAULT FALSE,
  activity_done BOOLEAN NOT NULL DEFAULT FALSE,
  activity_score INT,
  completed   BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id   INT REFERENCES lessons(id) ON DELETE CASCADE,
  module_id   INT REFERENCES modules(id) ON DELETE CASCADE,
  scope       TEXT NOT NULL CHECK (scope IN ('lesson','module_final')),
  score_pct   NUMERIC(5,2) NOT NULL,
  correct     INT NOT NULL,
  total       INT NOT NULL,
  passed      BOOLEAN NOT NULL,
  detail      JSONB NOT NULL,
  review      JSONB NOT NULL DEFAULT '[]',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS quiz_attempts_user ON quiz_attempts(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS points_ledger (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason_key  TEXT NOT NULL,      -- clave idempotente: evita puntuar dos veces lo mismo
  label       TEXT NOT NULL,
  points      INT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, reason_key)
);

CREATE TABLE IF NOT EXISTS badges_earned (
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_key   TEXT NOT NULL,
  earned_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, badge_key)
);

CREATE TABLE IF NOT EXISTS certificates (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_id   INT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  code        TEXT NOT NULL UNIQUE,
  score_pct   NUMERIC(5,2) NOT NULL,
  issued_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked     BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE(user_id, module_id)
);

CREATE TABLE IF NOT EXISTS system_sheets (
  id          SERIAL PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  kind        TEXT NOT NULL DEFAULT 'tabique',
  verified    BOOLEAN NOT NULL DEFAULT FALSE,
  source_doc  TEXT,                 -- referencia a la documentación técnica del fabricante
  params      JSONB NOT NULL,
  updated_by  INT REFERENCES users(id) ON DELETE SET NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS hotmart_events (
  id          SERIAL PRIMARY KEY,
  event_id    TEXT NOT NULL UNIQUE,   -- prevención de duplicados
  event_type  TEXT NOT NULL,
  buyer_email TEXT,
  outcome     TEXT NOT NULL,
  test        BOOLEAN NOT NULL DEFAULT FALSE,
  payload     JSONB NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id          SERIAL PRIMARY KEY,
  user_id     INT REFERENCES users(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,
  detail      JSONB NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rate_limits (
  key         TEXT PRIMARY KEY,
  hits        INT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lab_events (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tool        TEXT NOT NULL,
  detail      JSONB NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
