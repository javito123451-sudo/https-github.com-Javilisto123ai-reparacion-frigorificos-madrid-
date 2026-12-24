import { z } from "zod";
export const questionSchema = z.object({
  type: z.enum(["single", "tf", "match", "order", "numeric", "identify", "case"]),
  prompt: z.string().min(3).max(800), payload: z.record(z.string(), z.any()), answer: z.record(z.string(), z.any()),
  explanation: z.string().max(1500).default(""), review_topic: z.string().max(60).nullable().optional(), points: z.number().int().min(1).max(10).default(1),
});
