# OpenCode Agent Set — optimized for gpt-oss-20b + gemma4:26b

Hardware: Ryzen 9 5900X · 64GB DDR4 · RX 7900 XTX 24GB · Ollama + GhidraMCP

## The core design decision

**gpt-oss-20b is the backbone for everything tool-driven.** At ~12GB it serves the RE lead,
both RE subagents, and the coder — so **delegation never triggers a model swap**. That was
the single biggest flaw in the previous setup, and it's now gone.

gemma4:26b handles toolless chat and reasoning, where its quality edge matters and speed
doesn't. Switching to it costs one swap, but that's a deliberate Tab press, not something
that happens mid-session.

## The set

| Agent | Mode | Model | Reasoning | Tools | Purpose |
|---|---|---|---|---|---|
| `re-lead` | primary | gpt-oss:20b | **high** | Ghidra + bash + task | Orchestrates analysis, delegates |
| `decompiler` | subagent | gpt-oss:20b | medium | Ghidra read-only | Per-function deep dive |
| `annotator` | subagent | gpt-oss:20b | **low** | Ghidra write | Applies renames/comments |
| `coder` | primary | gpt-oss:20b | medium | files + bash, **no Ghidra** | Normal development |
| `ask` | primary | gemma4:26b | — | **none** | Q&A, explanation |
| `second-opinion` | subagent | qwen3-coder:30b | — | Ghidra read-only | Cross-architecture check |

## Why this allocation

**VRAM math (24GB budget):**

| Model | Weights | Left for KV cache |
|---|---|---|
| gpt-oss:20b | ~12GB | **~12GB** — enormous context headroom |
| gemma4:26b | ~16GB | ~8GB |
| qwen3-coder:30b | ~18GB | ~6GB |

gpt-oss-20b leaves roughly double the context headroom of the 30B. That directly solves the
problem you've been fighting: the GhidraMCP tool catalog finally fits with room to work.

**Reasoning effort is the new tuning knob.** gpt-oss supports configurable reasoning depth,
and it maps cleanly onto agent roles — `high` where planning and synthesis matter, `low`
where the work is mechanical. This also counters gpt-oss's known verbosity: you only pay
for chain-of-thought where it earns its keep.

**Cross-architecture second opinion.** `second-opinion` deliberately runs qwen3-coder:30b —
a different architecture. When two different models agree on a finding, that's real signal;
when one model checks its own work, it mostly isn't. It costs a swap, so use it sparingly
for genuinely contested conclusions.

**Read/write separation.** `decompiler` and `second-opinion` are hard-denied write access.
Only `annotator` can modify the Ghidra database, making annotation a deliberate step rather
than something that happens incidentally mid-analysis.

**Prompt-injection defense.** Every agent touching binary output carries an explicit
instruction to treat decompiled code, strings, and symbol names as hostile data — report
embedded instructions as a finding, never act on them. This is a live attack surface for
agentic RE.

## Install

```bash
cp opencode.json ~/.config/opencode/opencode.json
cp agent/*.md    ~/.config/opencode/agent/
```

Project-local alternative: `.opencode/agent/` (overrides global agents of the same name).

Before starting, set a real context window — Ollama defaults to 4K, which breaks agentic
MCP work:

```bash
OLLAMA_CONTEXT_LENGTH=32768 ollama serve
```

With gpt-oss-20b's 12GB of headroom you can likely push higher — try 65536 and watch for
spill into system RAM.

## Verify

```bash
opencode agent list     # all six loaded
opencode mcp list       # ghidra connected
```

Then Tab to `re-lead` with a binary open in Ghidra's CodeBrowser:

> List the functions, pick the three largest, and have @decompiler analyze each one.
> Tell me which handles untrusted input and cite the lines.

Run it twice. Local models are nondeterministic on tool-calling, and a single pass will
mislead you.

## Things to know

**Reasoning-effort syntax.** The `Reasoning: high|medium|low` line at the top of each system
prompt is the portable way to set gpt-oss's reasoning depth — it reads the directive from
the system message. If your OpenCode version exposes a native `options.reasoning_effort`
field for the provider, that's cleaner; check `opencode.json` schema docs. Verify the
setting takes effect by comparing output length between `annotator` (low) and `re-lead`
(high).

**gpt-oss knowledge cutoff is May 2024.** Fine for RE, where the binary is the source of
truth. Relevant for `coder` — the agent prompt tells it to read source rather than recall
library details.

**Models worth removing.** `gemma3:27b` is superseded by gemma4:26b at similar size.
`qwen3.6:35b` at 23GB leaves under 1GB for KV cache — unusable with MCP tools loaded. Keep
it only if you want it for occasional toolless deep reasoning.

**Fallback path.** If gpt-oss-20b stalls on a specific task, switch that agent's `model:`
line to `ollama/qwen3-coder:30b`. Different architecture, different failure modes — but
you'll give up context headroom and reintroduce swaps.
