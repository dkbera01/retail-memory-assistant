import inquirer from 'inquirer';
import { makeLlmCall } from './llm/index.js';
import { saveMemory } from './saveMemory.js';
import { searchMemories } from './memorySearch.js';

async function main() {
  const answer = await inquirer.prompt([
    {
      type: 'input',
      name: 'question',
      message: 'Enter your question:',
    },
  ]);
  const input = answer.question.trim();

  await saveMemory(input);
  const userMemory = await searchMemories(input);
  console.log('User Memory:', userMemory);

  const context = `User Memory:\n${userMemory}\n\nQuestion: ${input}`;

  const modelOutput = await makeLlmCall(context);
  console.log("Model Output:", modelOutput);
}

main();