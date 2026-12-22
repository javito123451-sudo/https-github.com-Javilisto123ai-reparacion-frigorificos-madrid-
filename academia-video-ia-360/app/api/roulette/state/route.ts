import { api } from "@/lib/api";
import { state } from "@/lib/roulette";
export const GET = api({}, async (_r, user) => state(user!.id));
