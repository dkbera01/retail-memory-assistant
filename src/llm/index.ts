import OpenAI from "openai";
import 'dotenv/config';
const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
})

export async function makeLlmCall(input: string): Promise<string> {
    let response = await client.responses.create({
        model: "gpt-4o-mini",
        instructions: "You are a helpful assistant that can answer questions.",
        input: input,
    })
    return response.output_text;
}

