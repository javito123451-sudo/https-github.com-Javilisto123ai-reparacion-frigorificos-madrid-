import { config } from "dotenv";
import path from "node:path";
const root = path.resolve(__dirname, "..");
config({ path: path.join(root, process.env.NODE_ENV === "test" ? ".env.test" : ".env.local") });
