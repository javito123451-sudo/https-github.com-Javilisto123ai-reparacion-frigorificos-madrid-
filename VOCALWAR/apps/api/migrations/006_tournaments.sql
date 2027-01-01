-- Torneos de eliminación directa
CREATE TABLE tournaments (
  id BIGSERIAL PRIMARY KEY,
  owner_id BIGINT NOT NULL REFERENCES users(id),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 80),
  song_ref TEXT NOT NULL DEFAULT 'C:major',
  max_players INT NOT NULL CHECK (max_players IN (4,8,16)),
  round_hours INT NOT NULL DEFAULT 24 CHECK (round_hours BETWEEN 1 AND 168),
  status TEXT NOT NULL DEFAULT 'registration' CHECK (status IN ('registration','running','finished')),
  rounds INT,                       -- nº de rondas una vez iniciado
  champion_id BIGINT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE tournament_players (
  tournament_id BIGINT REFERENCES tournaments(id) ON DELETE CASCADE,
  user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
  seed INT,
  PRIMARY KEY (tournament_id, user_id)
);
CREATE TABLE tournament_matches (
  id BIGSERIAL PRIMARY KEY,
  tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  round INT NOT NULL, slot INT NOT NULL,
  player_a BIGINT REFERENCES users(id), player_b BIGINT REFERENCES users(id),
  take_a BIGINT REFERENCES takes(id), take_b BIGINT REFERENCES takes(id),
  score_a NUMERIC(5,2), score_b NUMERIC(5,2),
  submitted_a TIMESTAMPTZ, submitted_b TIMESTAMPTZ,
  winner_id BIGINT REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','open','done')),
  ends_at TIMESTAMPTZ,
  UNIQUE (tournament_id, round, slot)
);
INSERT INTO achievements(code,title,description,badge,reward_coins) VALUES
 ('tournament_win','Campeón de torneo','Gana un torneo','👑',150),
 ('match_win','Ganador de duelo','Gana un duelo de torneo','🥊',20);
