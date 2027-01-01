-- Usuarios, perfiles y grabaciones (Fase 3/5)
CREATE EXTENSION IF NOT EXISTS citext;
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  email CITEXT UNIQUE NOT NULL,
  username CITEXT UNIQUE NOT NULL CHECK (username ~ '^[A-Za-z0-9_]{3,20}$'),
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','premium')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE takes (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Sin título',
  storage_key TEXT NOT NULL,
  mime TEXT NOT NULL,
  bytes BIGINT NOT NULL,
  duration_ms INT,
  settings JSONB NOT NULL DEFAULT '{}',   -- parámetros del Vocal Studio usados
  is_public BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX takes_user_idx ON takes(user_id, created_at DESC);
