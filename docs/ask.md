# brainpack ask

`brainpack ask` prepares question-specific project context for an AI assistant.

It does not answer the question. It reads existing BrainPack artifacts, matches the question against local Knowledge Units, and writes optimized context to:

```text
.brain/context/ask-context.json
```

## Usage

```bash
brainpack ask "Explain Supabase authentication"
brainpack ask "Explain Supabase authentication" --provider codex
brainpack ask "Explain routing" --json
brainpack ask "Explain state management" --markdown
brainpack ask "Explain tests" --summary
brainpack ask "Explain security" --debug
```

## What It Does

- Reads existing `.brain` artifacts.
- Reads Knowledge Units.
- Reads classified Knowledge Units when available.
- Parses the question locally.
- Expands deterministic keyword synonyms.
- Selects relevant Knowledge Units.
- Generates AI-ready context.
- Writes `.brain/context/ask-context.json`.

## What It Does Not Do

- It does not call AI.
- It does not answer the user's question.
- It does not access the network.
- It does not call provider APIs.
- It does not rerun Detector.
- It does not rerun Extractor.
- It does not modify project source files.

## Recommended Flow

```bash
brainpack analyze
brainpack ask "Explain Supabase authentication"
```

Then paste the generated context into ChatGPT, Claude, Codex, Gemini, Cursor, Continue, Aider, OpenHands, or another LLM together with the question.

