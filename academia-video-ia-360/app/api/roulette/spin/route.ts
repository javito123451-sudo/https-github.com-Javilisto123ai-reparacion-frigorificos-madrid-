import { api } from "@/lib/api";
import { spin } from "@/lib/roulette";
export const POST = api({}, async (_r, user) => spin(user!.id));
