import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import type { UserMemory } from "./saveMemory.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function getUsermemory(): Promise<UserMemory[]> {
  let userMemories: UserMemory[] = [];
  const memoryFilePath = path.join(__dirname, "data", "memories.json");

  try {
    const existingData = await fs.promises.readFile(memoryFilePath, "utf-8");
    userMemories = JSON.parse(existingData);
    if (!Array.isArray(userMemories)) {
      userMemories = [];
    }
  } catch (error: any) {
    if (error.code !== "ENOENT") {
      console.error("Error reading memory file:", error);
      return [];
    }
  }
  return userMemories;
}
