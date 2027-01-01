-- Competición (Fase 4)
CREATE TABLE teams (id BIGSERIAL PRIMARY KEY, name CITEXT UNIQUE NOT NULL, owner_id BIGINT NOT NULL REFERENCES users(id), created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE team_members (team_id BIGINT REFERENCES teams(id) ON DELETE CASCADE, user_id BIGINT REFERENCES users(id) ON DELETE CASCADE, role TEXT NOT NULL DEFAULT 'member', PRIMARY KEY (team_id, user_id));
CREATE TABLE competitions (
  id BIGSERIAL PRIMARY KEY,
  mode TEXT NOT NULL CHECK (mode IN ('solo','versus','battle','duet','team','daily','tournament')),
  title TEXT NOT NULL,
  song_ref TEXT,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ends_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','live','closed')),
  parent_id BIGINT REFERENCES competitions(id)   -- rondas de un torneo
);
CREATE TABLE entries (
  id BIGSERIAL PRIMARY KEY,
  competition_id BIGINT NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id),
  team_id BIGINT REFERENCES teams(id),
  take_id BIGINT NOT NULL REFERENCES takes(id),
  pitch_score NUMERIC(5,2),      -- calculado por el servidor a partir de la toma
  votes INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (competition_id, user_id)
);
CREATE INDEX entries_rank_idx ON entries(competition_id, pitch_score DESC NULLS LAST, votes DESC);
