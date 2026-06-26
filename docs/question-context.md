# Question Context

Question context is a small, focused BrainPack context artifact for one user question.

The normal provider context describes the project broadly. `brainpack ask` narrows that context by selecting Knowledge Units that match the question.

## Output

`brainpack ask` writes:

```text
.brain/context/ask-context.json
```

The JSON includes:

- `question`
- `provider`
- `matchedKeywords`
- `matchedCategories`
- `selectedKnowledgeUnits`
- `estimatedTokens`
- `reductionPercent`
- `context`
- `instructions`

## Instructions

The generated instructions are deterministic:

```text
Use this BrainPack context to answer the user's question.
Do not assume information that is not present.
If the context is insufficient, say what is missing.
```

## Using With AI Assistants

Use the generated context as the first part of your prompt, then include your question.

Provider options are metadata only. They do not call provider APIs.

```bash
brainpack ask "Explain Supabase authentication" --provider codex
brainpack ask "Explain Supabase authentication" --provider claude
brainpack ask "Explain Supabase authentication" --provider gpt
brainpack ask "Explain Supabase authentication" --provider gemini
```

The same local matching system is used for Cursor, Continue, Aider, OpenHands, and generic LLM usage.

## Why It Reduces Context Size

Full project context can include architecture, dependencies, routing, backend, testing, and documentation. A question about authentication usually needs only auth, security, backend, and role-related Knowledge Units.

`brainpack ask` keeps the relevant Knowledge Units and leaves unrelated context out of the generated question context.

