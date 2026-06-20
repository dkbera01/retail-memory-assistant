import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export interface UserMemory {
  type: string;
  content: string;
}
export async function saveMemory(input: string) {
  input = input.toLowerCase();
  let memoryData: UserMemory[] = [];
  const memoryFilePath = path.join(__dirname, "data", "memories.json");

  try {
    const existingData = await fs.promises.readFile(memoryFilePath, "utf-8");
    memoryData = JSON.parse(existingData);
    if (!Array.isArray(memoryData)) {
      memoryData = [];
    }
  } catch (error: any) {
    if (error.code !== "ENOENT") {
      console.error("Error reading memory file:", error);
      return;
    }
  }
  if (
    input.includes("prefer") ||
    input.includes("like") ||
    input.includes("enjoy") ||
    input.includes("love")
  ) {
    const userMemory = {
      type: "preference", //Semantic type for the memory
      content: input,
    };
    memoryData.push(userMemory);
  }
  //Episodic memory can be added here based on certain keywords or patterns in the input. For example: specific past events ("the user asked about X last Tuesday")
  if (input.includes("asked about") && input.includes("last") || input.includes("ordered") || input.includes("purchased")) {
    const userMemory = {
      type: "episodic", //Episodic  type for the memory
      content: input,
    };
    memoryData.push(userMemory);
  }

  await fs.promises.writeFile(
    path.join(__dirname, "data", "memories.json"),
    JSON.stringify(memoryData, null, 2),
  );
}
