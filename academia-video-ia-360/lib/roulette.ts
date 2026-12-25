import { randomInt } from "node:crypto";
import type { PoolClient } from "pg";
import { q, q1, tx } from "./db";
import { gradeAnswer, publicData, correctText, type QType } from "./grading";
import { scoreAnswer, rankFor, cardsEarned } from "./scoring";
import { bad } from "./api";

export const SLOTS = [
  { type: "quick", label: "Pregunta rápida" },
  { type: "truefalse", label: "Verdad o mentira" },
  { type: "gap", label: "Caza el fallo" },
  { type: "shot", label: "Adivina la toma" },
  { type: "credits", label: "Cuentas claras" },
  { type: "complete", label: "Completa el prompt" },
  { type: "order", label: "Pon en orden" },
  { type: "double", label: "Premio doble" },
] as const;
const GRADE_AS: Record<string, QType> = { quick: "mcq", truefalse: "tf", gap: "mcq", shot: "mcq", complete: "mcq", credits: "number", order: "order" };
export const gradeType = (t: string) => GRADE_AS[t];

export async function getStats(userId: number, c?: { query: PoolClient["query"] }) {
  const run = c ? async (s: string, p: unknown[]) => (await c.query(s, p as any[])).rows : q;
  await run("INSERT INTO user_stats (user_id) VALUES ($1) ON CONFLICT DO NOTHING", [userId]);
  const [s] = await run("SELECT * FROM user_stats WHERE user_id=$1", [userId]);
  return s as { user_id: number; points: number; streak: number; best_streak: number; correct_total: number; answered_total: number };
}

export async function state(userId: number) {
  const s = await getStats(userId);
  const cards = await q(`SELECT k.id, k.position, k.title, (uc.card_id IS NOT NULL) AS unlocked, CASE WHEN uc.card_id IS NOT NULL THEN k.secret_prompt END AS secret_prompt
                         FROM cards k LEFT JOIN user_cards uc ON uc.card_id=k.id AND uc.user_id=$1 ORDER BY k.position`, [userId]);
  const rank = rankFor(s.points);
  return { points: s.points, streak: s.streak, bestStreak: s.best_streak, correctTotal: s.correct_total, answeredTotal: s.answered_total, rank, cards, nextCardIn: s.correct_total >= 30 ? null : 5 - (s.correct_total % 5) };
}

function toClient(ch: any, spin: any) {
  return {
    spinId: spin.id, slot: spin.slot, double: spin.double_prize, issuedAt: spin.issued_at, label: SLOTS[spin.slot].label,
    challenge: { type: ch.type, prompt: ch.prompt, data: publicData(GRADE_AS[ch.type], ch.data), extra: ch.type === "shot" ? { scene: ch.data.scene } : undefined },
  };
}

export async function spin(userId: number) {
  // Si ya hay un reto sin contestar, se devuelve el mismo (no se puede repetir la tirada hasta encontrar uno fácil)
  const pending = await q1("SELECT s.*, c.type, c.prompt, c.data FROM spins s JOIN challenges c ON c.id=s.challenge_id WHERE s.user_id=$1 AND s.answered_at IS NULL ORDER BY s.id DESC LIMIT 1", [userId]);
  if (pending) return { ...toClient(pending, pending), resumed: true };

  const slot = randomInt(0, SLOTS.length);
  const isDouble = SLOTS[slot].type === "double";
  const types = await q<{ type: string }>("SELECT DISTINCT type FROM challenges WHERE active");
  if (!types.length) throw bad("Aún no hay retos disponibles", 409);
  const available = types.map((t) => t.type);
  let type: string = SLOTS[slot].type;
  if (isDouble || !available.includes(type)) type = available[randomInt(0, available.length)];
  // Reto menos visto por este alumno dentro de su tipo (no se repiten hasta agotar los de ese tipo)
  const cands = await q<{ id: number; seen: number }>(
    `SELECT c.id, count(s.id)::int AS seen FROM challenges c LEFT JOIN spins s ON s.challenge_id=c.id AND s.user_id=$1
     WHERE c.active AND c.type=$2 GROUP BY c.id`, [userId, type]);
  const min = Math.min(...cands.map((c) => c.seen));
  const pool = cands.filter((c) => c.seen === min);
  const chosen = pool[randomInt(0, pool.length)].id;
  const ch = await q1("SELECT * FROM challenges WHERE id=$1", [chosen]);
  const sp = await q1("INSERT INTO spins (user_id, challenge_id, slot, double_prize) VALUES ($1,$2,$3,$4) RETURNING *", [userId, chosen, slot, isDouble]);
  return { ...toClient(ch, sp), resumed: false };
}

export async function answer(userId: number, spinId: number, response: unknown) {
  return tx(async (c) => {
    const sp = (await c.query(`SELECT s.*, c.type, c.data, c.explanation, c.prompt, EXTRACT(EPOCH FROM (now() - s.issued_at))::float AS secs
        FROM spins s JOIN challenges c ON c.id=s.challenge_id WHERE s.id=$1 AND s.user_id=$2 FOR UPDATE OF s`, [spinId, userId])).rows[0];
    if (!sp) throw bad("Reto no encontrado", 404);
    if (sp.answered_at) throw bad("Este reto ya se ha contestado", 409);
    const gt = GRADE_AS[sp.type];
    const correct = gradeAnswer(gt, sp.data, response);
    const stats = await getStats(userId, c);
    const before = rankFor(stats.points);
    const sc = scoreAnswer({ correct, streakBefore: stats.streak, seconds: sp.secs, double: sp.double_prize });
    const newStreak = sc.streakAfter;
    const newCorrect = stats.correct_total + (correct ? 1 : 0);
    await c.query("UPDATE spins SET answered_at=now(), correct=$1, points=$2 WHERE id=$3", [correct, sc.total, spinId]);
    await c.query(`UPDATE user_stats SET points=points+$1, streak=$2, best_streak=GREATEST(best_streak,$2), correct_total=$3, answered_total=answered_total+1 WHERE user_id=$4`, [sc.total, newStreak, newCorrect, userId]);
    // cartas: una cada cinco aciertos
    const have = (await c.query("SELECT card_id FROM user_cards WHERE user_id=$1", [userId])).rows.length;
    const target = cardsEarned(newCorrect);
    const unlocked: { title: string; secret_prompt: string; position: number }[] = [];
    if (correct && target > have) {
      const cards = (await c.query("SELECT id, position, title, secret_prompt FROM cards WHERE id NOT IN (SELECT card_id FROM user_cards WHERE user_id=$1) ORDER BY position LIMIT $2", [userId, target - have])).rows;
      for (const k of cards) {
        await c.query("INSERT INTO user_cards (user_id, card_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [userId, k.id]);
        unlocked.push(k);
      }
    }
    const points = stats.points + sc.total;
    return {
      correct, explanation: sp.explanation, correctAnswer: correctText(gt, sp.data), seconds: Math.round(sp.secs * 10) / 10,
      score: sc, double: sp.double_prize, points, streak: newStreak,
      rank: rankFor(points), rankUp: rankFor(points).index > before.index, unlockedCards: unlocked,
    };
  });
}
