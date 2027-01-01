-- Gamificación (Fase 6) y monetización (Fase 7)
CREATE TABLE player_stats (user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, xp BIGINT NOT NULL DEFAULT 0, coins BIGINT NOT NULL DEFAULT 0 CHECK (coins >= 0));
CREATE TABLE xp_events (id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, reason TEXT NOT NULL, xp INT NOT NULL, coins INT NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE achievements (code TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL, badge TEXT NOT NULL, reward_coins INT NOT NULL DEFAULT 0);
CREATE TABLE user_achievements (user_id BIGINT REFERENCES users(id) ON DELETE CASCADE, code TEXT REFERENCES achievements(code), unlocked_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (user_id, code));
CREATE TABLE shop_items (code TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('vocal_effect','theme','badge')), price_coins INT NOT NULL CHECK (price_coins >= 0), premium_only BOOLEAN NOT NULL DEFAULT false, params JSONB NOT NULL DEFAULT '{}');
CREATE TABLE inventory (user_id BIGINT REFERENCES users(id) ON DELETE CASCADE, item_code TEXT REFERENCES shop_items(code), acquired_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (user_id, item_code));
-- Suscripciones: solo registro de estado. La pasarela de pago NO está activada (requiere autorización expresa).
CREATE TABLE subscriptions (id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, provider TEXT NOT NULL, provider_ref TEXT, status TEXT NOT NULL CHECK (status IN ('active','past_due','canceled')), current_period_end TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
