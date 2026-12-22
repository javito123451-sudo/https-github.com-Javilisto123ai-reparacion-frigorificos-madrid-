-- Academia Vídeo IA 360 · esquema PostgreSQL (idempotente)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('admin','teacher','student')),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS courses (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  position INT NOT NULL,
  title TEXT NOT NULL,
  level_label TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  price_eur NUMERIC(8,2),
  price_note TEXT NOT NULL DEFAULT '',
  hotmart_product_name TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('active','pending'))
);

CREATE TABLE IF NOT EXISTS lessons (
  id SERIAL PRIMARY KEY,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  position INT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('developed','pending')),
  duration_min TEXT NOT NULL DEFAULT '',
  objectives JSONB NOT NULL DEFAULT '[]',
  video_url TEXT NOT NULL DEFAULT '',
  activity JSONB,
  body_md TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by INT REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS enrollments (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('test_mode','hotmart','admin')),
  external_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_id)
);

-- Compras de Hotmart recibidas antes de que el comprador se registre
CREATE TABLE IF NOT EXISTS pending_enrollments (
  email TEXT NOT NULL,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  external_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (email, course_id)
);

CREATE TABLE IF NOT EXISTS hotmart_events (
  id SERIAL PRIMARY KEY,
  event TEXT NOT NULL,
  transaction_ref TEXT NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (event, transaction_ref)
);

-- Progreso: abrir una lección NO es completarla
CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  opened_at TIMESTAMPTZ,
  activity_passed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS exam_questions (
  id SERIAL PRIMARY KEY,
  lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  position INT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('mcq','tf','match','order','case')),
  prompt TEXT NOT NULL,
  data JSONB NOT NULL,
  explanation TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS exam_attempts (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  correct INT NOT NULL,
  total INT NOT NULL,
  score NUMERIC(4,1) NOT NULL,
  passed BOOLEAN NOT NULL,
  details JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activity_attempts (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  correct INT NOT NULL,
  total INT NOT NULL,
  passed BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Laboratorio
CREATE TABLE IF NOT EXISTS lab_results (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  data JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lab_results_user_kind ON lab_results(user_id, kind);

CREATE TABLE IF NOT EXISTS lab_saves (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, kind)
);

CREATE TABLE IF NOT EXISTS llm_usage (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day DATE NOT NULL,
  count INT NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);

-- Ruleta de retos
CREATE TABLE IF NOT EXISTS challenges (
  id SERIAL PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('quick','truefalse','gap','shot','credits','complete','order')),
  prompt TEXT NOT NULL,
  data JSONB NOT NULL,
  explanation TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS spins (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_id INT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  slot INT NOT NULL,
  double_prize BOOLEAN NOT NULL DEFAULT FALSE,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  answered_at TIMESTAMPTZ,
  correct BOOLEAN,
  points INT NOT NULL DEFAULT 0,
  seen_cycle INT NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS spins_user ON spins(user_id, challenge_id);

CREATE TABLE IF NOT EXISTS user_stats (
  user_id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  points INT NOT NULL DEFAULT 0,
  streak INT NOT NULL DEFAULT 0,
  best_streak INT NOT NULL DEFAULT 0,
  correct_total INT NOT NULL DEFAULT 0,
  answered_total INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS cards (
  id SERIAL PRIMARY KEY,
  position INT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  secret_prompt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_cards (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  card_id INT NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, card_id)
);

-- Herramientas (datos que cambian: se editan aquí, no en las lecciones)
CREATE TABLE IF NOT EXISTS tools (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  model TEXT NOT NULL DEFAULT '',
  clip_seconds TEXT NOT NULL DEFAULT '',
  credits TEXT NOT NULL DEFAULT '',
  source_url TEXT NOT NULL DEFAULT '',
  reviewed_on DATE,
  notes TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS certificates (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  lessons JSONB NOT NULL,
  best_score NUMERIC(4,1) NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, course_id)
);
