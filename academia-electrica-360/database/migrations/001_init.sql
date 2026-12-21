-- Academia Eléctrica 360 — esquema inicial
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'alumno' CHECK (role IN ('admin','profesor','alumno')),
  level         TEXT NOT NULL DEFAULT 'principiante' CHECK (level IN ('principiante','intermedio','profesional')),
  avatar        TEXT NOT NULL DEFAULT 'bolt',
  active        BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  TEXT NOT NULL UNIQUE,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_idx ON sessions(user_id);

CREATE TABLE login_attempts (
  id         SERIAL PRIMARY KEY,
  email      TEXT NOT NULL,
  ok         BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX login_attempts_email_idx ON login_attempts(email, created_at);

CREATE TABLE departments (
  id          SERIAL PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  title       TEXT NOT NULL,
  summary     TEXT NOT NULL DEFAULT '',
  topics      JSONB NOT NULL DEFAULT '[]',
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('available','pending')),
  position    INT NOT NULL DEFAULT 0
);

CREATE TABLE courses (
  id            SERIAL PRIMARY KEY,
  department_id INT REFERENCES departments(id) ON DELETE SET NULL,
  slug          TEXT NOT NULL UNIQUE,
  title         TEXT NOT NULL,
  summary       TEXT NOT NULL DEFAULT '',
  level         TEXT NOT NULL DEFAULT 'principiante',
  price_cents   INT NOT NULL DEFAULT 0,
  currency      TEXT NOT NULL DEFAULT 'EUR',
  published     BOOLEAN NOT NULL DEFAULT FALSE,
  hotmart_product_id TEXT,
  final_exam_pass_percent INT NOT NULL DEFAULT 70,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE modules (
  id          SERIAL PRIMARY KEY,
  course_id   INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  summary     TEXT NOT NULL DEFAULT '',
  position    INT NOT NULL DEFAULT 0,
  published   BOOLEAN NOT NULL DEFAULT FALSE
);

-- status: 'pending' = pendiente de producción (sin contenido); 'draft' = en edición; 'published' = visible para alumnos
CREATE TABLE lessons (
  id           SERIAL PRIMARY KEY,
  module_id    INT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  slug         TEXT NOT NULL,
  title        TEXT NOT NULL,
  position     INT NOT NULL DEFAULT 0,
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','draft','published')),
  duration_min INT NOT NULL DEFAULT 0,
  objectives   JSONB NOT NULL DEFAULT '[]',
  content_md   TEXT NOT NULL DEFAULT '',
  video_url    TEXT,
  video_file   TEXT,
  slides       JSONB NOT NULL DEFAULT '[]',
  glossary     JSONB NOT NULL DEFAULT '[]',
  UNIQUE (module_id, slug)
);

CREATE TABLE resources (
  id         SERIAL PRIMARY KEY,
  lesson_id  INT REFERENCES lessons(id) ON DELETE CASCADE,
  course_id  INT REFERENCES courses(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  kind       TEXT NOT NULL CHECK (kind IN ('pdf','pptx','imagen','otro')),
  file_path  TEXT NOT NULL,          -- ruta relativa a la raíz del proyecto (courses/…, manuales/…, storage/uploads/…)
  mime       TEXT NOT NULL DEFAULT 'application/octet-stream',
  library    BOOLEAN NOT NULL DEFAULT FALSE,
  staff_only BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE enrollments (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id   INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','revoked')),
  source      TEXT NOT NULL DEFAULT 'hotmart' CHECK (source IN ('hotmart','demo','admin','test')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, course_id)
);

-- Un cuestionario puede ser de lección (actividad / examen) o final de curso
CREATE TABLE quizzes (
  id            SERIAL PRIMARY KEY,
  lesson_id     INT REFERENCES lessons(id) ON DELETE CASCADE,
  course_id     INT REFERENCES courses(id) ON DELETE CASCADE,
  kind          TEXT NOT NULL CHECK (kind IN ('activity','exam','final')),
  title         TEXT NOT NULL,
  intro         TEXT NOT NULL DEFAULT '',
  pass_percent  INT NOT NULL DEFAULT 70,
  max_attempts  INT NOT NULL DEFAULT 3,      -- 0 = ilimitados
  published     BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE questions (
  id           SERIAL PRIMARY KEY,
  quiz_id      INT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  position     INT NOT NULL DEFAULT 0,
  type         TEXT NOT NULL CHECK (type IN ('mcq','tf','match','order','identify','calc','fill','case')),
  prompt       TEXT NOT NULL,
  data         JSONB NOT NULL,       -- parte visible para el alumno (opciones, pares, etc.)
  solution     JSONB NOT NULL,       -- NUNCA se envía al navegador antes de corregir
  explanation  TEXT NOT NULL DEFAULT '',
  points       NUMERIC NOT NULL DEFAULT 1,
  review_topic TEXT NOT NULL DEFAULT ''   -- para recomendaciones de repaso
);

CREATE TABLE attempts (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quiz_id     INT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  answers     JSONB NOT NULL,
  score       NUMERIC NOT NULL,
  max_score   NUMERIC NOT NULL,
  percent     NUMERIC NOT NULL,
  passed      BOOLEAN NOT NULL,
  details     JSONB NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX attempts_user_quiz_idx ON attempts(user_id, quiz_id);

CREATE TABLE lesson_progress (
  user_id        INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id      INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  class_viewed   BOOLEAN NOT NULL DEFAULT FALSE,   -- clase/presentación recorrida hasta el final
  notes_read     BOOLEAN NOT NULL DEFAULT FALSE,
  seconds_spent  INT NOT NULL DEFAULT 0,
  class_started_at TIMESTAMPTZ,
  completed_at   TIMESTAMPTZ,                      -- solo se rellena en servidor al cumplir criterios
  last_seen_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE xp_events (
  id         SERIAL PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL,
  ref        TEXT NOT NULL,           -- clave de idempotencia (p. ej. 'exam:12:passed')
  amount     INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, kind, ref)
);

CREATE TABLE activity_days (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day     DATE NOT NULL,
  PRIMARY KEY (user_id, day)
);

CREATE TABLE user_badges (
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code       TEXT NOT NULL,
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, code)
);

CREATE TABLE lab_challenges (
  user_id      INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge    TEXT NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, challenge)
);

CREATE TABLE certificates (
  id          SERIAL PRIMARY KEY,
  code        TEXT NOT NULL UNIQUE,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id   INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  lesson_id   INT REFERENCES lessons(id) ON DELETE CASCADE,
  scope       TEXT NOT NULL CHECK (scope IN ('course','lesson')),
  final_percent NUMERIC NOT NULL,
  issued_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at  TIMESTAMPTZ,
  revoked_reason TEXT
);
CREATE UNIQUE INDEX certificates_unique_idx ON certificates(user_id, course_id, scope, COALESCE(lesson_id, 0)) WHERE revoked_at IS NULL;

CREATE TABLE purchases (
  id             SERIAL PRIMARY KEY,
  transaction_id TEXT NOT NULL UNIQUE,
  email          TEXT NOT NULL,
  buyer_name     TEXT,
  product_id     TEXT NOT NULL,
  course_id      INT REFERENCES courses(id) ON DELETE SET NULL,
  status         TEXT NOT NULL,         -- approved | canceled | refunded | chargeback | delayed
  amount_cents   INT,
  currency       TEXT,
  is_test        BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX purchases_email_idx ON purchases(lower(email));

CREATE TABLE hotmart_events (
  id           SERIAL PRIMARY KEY,
  event_id     TEXT NOT NULL UNIQUE,    -- protección frente a duplicados
  event_type   TEXT NOT NULL,
  is_test      BOOLEAN NOT NULL DEFAULT FALSE,
  payload      JSONB NOT NULL,
  result       TEXT NOT NULL DEFAULT 'received',
  error        TEXT,
  received_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
  id         SERIAL PRIMARY KEY,
  user_id    INT REFERENCES users(id) ON DELETE SET NULL,
  action     TEXT NOT NULL,
  target     TEXT,
  meta       JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX audit_created_idx ON audit_log(created_at DESC);
