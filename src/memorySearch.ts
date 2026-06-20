import { getUsermemory } from "./retrieveMemory.js";

export async function searchMemories(query: string): Promise<string> {
  const userMemories = await getUsermemory();

  const keywords = [
    "recommend",
    "suggest",
    "buy",
    "phone",
    "laptop",
    "product",
  ];

  const queryLower = query.toLowerCase();
  const isRelevant = keywords.some((keyword) => queryLower.includes(keyword));

  const memories = userMemories.filter((memory) => {
    if (isRelevant) {
      return memory.type === "preference";
    } else {
      return memory.type === "episodic";
    }
  });

  return memories.map((memory) => `${memory.content}`).join("\n");
}
