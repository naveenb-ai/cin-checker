# AI conversation exports

This folder contains **genuine** Markdown exports of the AI conversations
used to build this project. They are mechanical conversions of the raw
logs (ChatGPT Exporter for `01`; Claude Code's local session JSONL for
`02`–`04`) — not rewrites. Do not fabricate or paraphrase transcripts.

## Files

| File | Source | Contents |
|---|---|---|
| `01-chatgpt-research.md` | ChatGPT Exporter | Phase 1 research: CIN/LLPIN formats, state & category tables, the source-table correction, architecture proposal, and the Phase 2 approval prompt |
| `02-claude-code-phase2.md` | Claude Code session log | Short session: the "read the PRD, do Phase 1 research" prompt (interrupted early) |
| `03-claude-code-phase3-4.md` | Claude Code session log | Short side-session (skill/UX invocations) |
| `04-claude-code-phase5-6.md` | Claude Code session log | The main session — spans Phase 2 through 6: scaffold, validation engine + tests, UI, QA, docs, release prep, and the 10-issue fix pass (commits `b340491`, `289991e`) |

## How the Claude Code exports were made

`02`–`04` were converted from Claude Code's local session files
(`~/.claude/projects/d--PROJECTS-filesure-cin-checker/*.jsonl`) with a
small mechanical script (`jsonl2md.py`) that turns each
`user`/`assistant` JSONL record into a `## Human` / `## Assistant`
Markdown section. No AI summarized or rewrote the content. The only
post-processing was removing harness metadata (`system-reminder` blocks
and mechanical `*[tool call: …]*` marker lines) so the file reads as a
conversation.

## Verification

Each export shows **your own messages in full**, not just the AI
responses. Spot-check: search `01` for the Phase 2 approval prompt;
search `04` for "Processed 500 of" (cap-fix report) and `b340491`
(push commit). If an export looks truncated or paraphrased, re-export it
— a rewrite is not an export.
