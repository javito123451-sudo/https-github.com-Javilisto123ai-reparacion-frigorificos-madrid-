import fs from "node:fs";
import path from "node:path";
import { MODULES } from "../courses/curso";
const m = MODULES[1];
fs.writeFileSync(path.resolve(__dirname, "../courses/m2.json"), JSON.stringify({ title: m.title, summary: m.summary, lessons: m.lessons, finalExam: m.finalExam }, null, 1));
console.log("courses/m2.json");
