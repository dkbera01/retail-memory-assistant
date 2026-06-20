# 05 - Retail Memory Assistant

I built a practical implementation of **memory fundamentals** for AI agents. This is a retail assistant that remembers my users' preferences and past interactions—and more importantly, knows **when and how to use those memories**.

---

## What I Learned About Memory

Memory in AI systems comes in different types. I didn't realize this at first—I thought memory was just "save everything and dump it in the prompt". But I learned that's wrong.

### 1. **Working Memory** (Current Conversation Only)
When I built this, I realized: conversation history is temporary. It's the context you share within one conversation.

```
User: "Tell me about Samsung phones"
Assistant: [remembers this right now]
User: "And what about the price?"
Assistant: [can still reference Samsung from 2 messages ago]

BUT...
[User closes chat]
[Conversation ends]
[This context is gone forever]
```

This is working memory. It helps within a session. It dies with the session.

### 2. **Long-Term Memory** (Persistent)
I wanted something that *survives* the conversation. That's long-term memory.

```
Session 1: 
User: "I prefer Samsung"
[saved to memories.json]

Session 2 (next day):
Assistant: "Based on your preference for Samsung..."
[retrieved from memories.json - survived!]
```

This is what I implemented. Memories persist.

### 3. **Semantic Memory** (What the User *Likes*)
I classified these as patterns:

Examples of semantic memory I save:
```
- "I prefer Samsung"
- "I like good cameras"  
- "I have a ₹30,000 budget"
```

**Character**: Timeless facts about preference.

### 4. **Episodic Memory** (What the User *Did*)
I classify these differently:

Examples of episodic memory I save:
```
- "I purchased a phone on June 15"
- "I asked about Samsung last week"
- "I returned a product yesterday"
```

**Character**: Time-bound events.

---

## How I Built This

```
┌─────────────────────────────────────────────┐
│         User Question                       │
│   "Recommend a phone under ₹30,000"        │
└────────────────┬────────────────────────────┘
                 │
                 ▼
      ┌──────────────────────┐
      │  1. Save Memory      │
      │  (semantic/episodic) │
      └──────────────────────┘
                 │
                 ▼
      ┌──────────────────────┐
      │  2. Search Memories  │
      │  (relevant only)     │
      └──────────────────────┘
                 │
                 ▼
      ┌──────────────────────┐
      │  3. Inject Context   │
      │  (working memory)    │
      └──────────────────────┘
                 │
                 ▼
      ┌──────────────────────┐
      │  4. Call LLM         │
      │  with Context        │
      └──────────────────────┘
                 │
                 ▼
      ┌──────────────────────┐
      │  5. Return Answer    │
      │  (personalized!)     │
      └──────────────────────┘
```

I implemented each of these steps as separate functions.

---

## Project Structure

I organized the code so each memory concept has its own module:

```
src/
├── index.ts              # Main entry—orchestrates the whole flow
├── saveMemory.ts         # Step 1: Parse and save memories
├── memorySearch.ts       # Step 2: Find relevant memories
├── retrieveMemory.ts     # Helper: Load from JSON
├── llm/
│   └── index.ts          # Step 4: Call OpenAI
└── data/
    └── memories.json     # Storage
```

Each file has one responsibility. This made it easy to understand and debug.

### What Each Function Does

#### `saveMemory()` — Classification
I learned to parse user input and classify it using keyword detection:

```typescript
// If user says: "I prefer Samsung phones"
// → Saved as SEMANTIC (preference)

// If user says: "I ordered a phone yesterday"  
// → Saved as EPISODIC (event)
```

**Key insight**: Simple keyword matching goes surprisingly far. I use patterns like "prefer", "like", "enjoy", "ordered", "purchased" to classify.

#### `memorySearch()` — Relevance Ranking
This was the biggest "aha moment" for me. I don't return all memories—I search for relevant ones:

```typescript
// User asks: "Recommend a phone under ₹30,000"
// Returns: "User prefers Samsung" ✅ (relevant)
// Ignores: "User ordered milk in January" ❌ (noise)
```

**Key insight**: Relevance = reducing context to signal-to-noise.

#### `makeLlmCall()` — Context Injection
I pass retrieved memories as part of the system context:

```typescript
const context = `User Memory:\n${userMemory}\n\nQuestion: ${input}`;
```

**Key insight**: Memories aren't instructions to the LLM. They're context. The difference matters.

---

## How I Test This

**During Development** (with hot-reload):
```bash
pnpm dev
```
I use this constantly. Nodemon restarts when I change files.

**Building for Production**:
```bash
pnpm build
```
Compiles TypeScript to JavaScript in `dist/`.

**Running the Compiled Version**:
```bash
pnpm start
```
This is what runs in production.

---

## What Happens When I Run It

Here's a real session I tested:

```
? Enter your question: I prefer Samsung and have a budget of ₹30,000.

memories [
  { type: 'semantic', content: 'i prefer samsung' },
  { type: 'semantic', content: 'have a budget of ₹30,000' }
]

User Memory: 
i prefer samsung
have a budget of ₹30,000

Model Output: 
"Based on your preference for Samsung and your ₹30,000 budget, 
I recommend the Samsung Galaxy M35 or Galaxy A16..."

? Enter your question: 
```

What I notice:
1. ✅ Memories were classified correctly (both semantic)
2. ✅ Retrieved only the relevant memories
3. ✅ LLM got the context and made a personalized recommendation
4. ✅ Ready for the next question

This is the full loop working.

---

## The Memory Loop I Implemented

When I trace through the code, here's what happens:

**Step 1: Input Arrives**
```
User: "I prefer Samsung and have ₹30,000 budget"
```

**Step 2: Classify & Save**
```typescript
// saveMemory() runs classification
if (input.includes("prefer")) {
  → { type: "semantic", content: "..." }
}
// Written to memories.json
```

**Step 3: Search**
```typescript
// Next question arrives: "Recommend a phone"
// memorySearch() finds: "User prefers Samsung", "User has ₹30,000 budget"
```

**Step 4: Inject**
```typescript
const context = `
User Memory:
- User prefers Samsung
- User has ₹30,000 budget

Question: Recommend a phone
`;
```

**Step 5: LLM Answers**
```
"I recommend the Samsung Galaxy M35 under ₹30,000..."
```

I'm not telling the LLM *how* to recommend. I'm giving it facts about the user.

---

## Key Principles I Discovered

### ✅ Don't Inject All Memories
I initially thought: "Just pass all memories to the LLM!"

**What I learned**: That causes:
- Context bloat (too many tokens)
- Confusion (irrelevant info hurts more than helps)
- Cost explosion

**The fix**: Search first, inject only relevant memories.

### ✅ Separate Semantic from Episodic
I initially confused them. Now I understand:
- **Semantic** = "What the user likes" (timeless)
- **Episodic** = "What the user did" (time-bound)

Different storage, different retrieval patterns.

### ✅ Memory Isn't Forever (in real systems)
I built this with "memories never expire". Real systems need:
- **Summarization** — Combine old memories into summaries
- **Deduplication** — Remove identical memories
- **Forgetting** — Explicit deletion policies
- **Compression** — Archive old data

---

## What's Next for Me?

I've mastered memory fundamentals:
- ✅ Semantic vs Episodic
- ✅ Retrieval
- ✅ Injection

Now I'm moving to **Phase 4: Agent Loops** — where agents stop just answering questions and start *planning* and *acting*:

```
Plan → Act → Observe → Reflect → Iterate
```

This is where the real power comes from. Not just remembering things, but actually doing things.

---

## To Set This Up

I needed:

1. **An OpenAI API key** (create `.env` file):
```
OPENAI_API_KEY=sk-...
```

2. **Install dependencies**:
```bash
pnpm install
```

Then I was ready to run `pnpm dev`.

---

## The Technologies I Used

- **TypeScript** — Caught bugs before runtime
- **OpenAI API** — The brains of the system
- **Inquirer** — Interactive CLI to test memory in real-time
- **Nodemon** — Instant feedback while developing
- **pnpm** — Fast, lightweight package manager

---

## What I Learned

### Core Concepts
- ✅ **Memory has types** — Not all memory is the same. Semantic (preferences), episodic (events), working (current), and long-term (persistent) serve different purposes.
- ✅ **Memories don't all stay together** — Dumping all memories into prompts causes confusion. Smart retrieval matters.
- ✅ **Relevance is key** — When answering "recommend a phone", I care about budget & brand preference, NOT "user ordered milk in January".
- ✅ **Memory is architecture** — It's not just storage. It's planning what to save, when to retrieve, how to inject.

### What I Built
- `saveMemory()` — I learned to parse user input and classify it (semantic vs episodic)
- `memorySearch()` — I learned to retrieve only relevant memories, not everything
- `makeLlmCall()` — I learned to inject memories as context, not as instructions
- Full pipeline — Save → Search → Inject → LLM → Answer

### Why This Matters
I now understand how:
- **Chatbots** remember you across conversations
- **Recommendation systems** personalize without exploding in complexity
- **Retail assistants** stay context-aware without hallucinating
- **Real agents** build persistent state instead of starting fresh each time

---

## My Learning Journey

I'm in **Phase 3 of an 8-phase AI engineering course**. Here's what I've covered so far:

- Phase 1: LLM Basics & Prompting ✅
- Phase 2: Structured Outputs & Tool Calling ✅
- Phase 3: **Memory Fundamentals** ← I just finished this
- Phase 4: Agent Loops (coming next)
- Phase 5: Advanced Retrieval
- Phase 6: Multi-Agent Systems
- Phase 7: Production Deployment
- Phase 8: Advanced Orchestration

