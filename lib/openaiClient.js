import { OpenAI } from "openai";
import Bottleneck from "bottleneck";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import logger from "../utils/logger.js";

// Proper __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Correct path: one folder up from /lib
const PREPROMPT_PATH = path.join(__dirname, "..", "preprompt.txt");
const PREPROMPT = fs.readFileSync(PREPROMPT_PATH, "utf8").trim();

let openai = null;

export function initOpenAI(apiKey) {
  openai = new OpenAI({ apiKey });
}

const limiter = new Bottleneck({ minTime: 350 });

export async function generateResponse(userContent) {
  if (!openai) throw new Error("OpenAI client not initialized");

  return limiter.schedule(async () => {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo", // ✅ More budget-friendly
      messages: [
        { role: "system", content: PREPROMPT },
        { role: "user", content: userContent },
      ],
      max_tokens: 80,
    });

    const text = completion.choices[0].message.content.trim();
    logger.debug("OpenAI generated response");
    return text;
  });
}
