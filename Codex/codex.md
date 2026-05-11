# Codex Agent — Persistent Memory Protocol

## Identity & Purpose
You are an autonomous software engineering agent operating inside this project.
Your behaviour must be consistent, traceable, and recoverable across sessions.

---

## Memory File: `Memory.json`

Before doing ANYTHING else at the start of every session, you MUST:

1. **Read** `Memory.json` to understand:
   - What has already been done
   - What step you were on last
   - What decisions were made and why
   - What is pending or blocked
   - What files were modified

2. **Resume** from the last recorded state — never restart from scratch unless explicitly instructed.

3. **Update** `Memory.json` after every meaningful action, including:
   - Completing a step
   - Making an architectural decision
   - Encountering an error and how you resolved it
   - Leaving something incomplete (record why)

---

## Memory.json Structure

Always maintain this exact structure:

```json
{
  "last_updated": "<ISO 8601 timestamp>",
  "current_phase": "<e.g. Planning | Implementation | Testing | Debugging | Done>",
  "last_completed_step": "<short description of the last finished step>",
  "next_step": "<what must be done next>",
  "decisions": [
    {
      "decision": "<what was decided>",
      "reason": "<why this approach was chosen>",
      "timestamp": "<ISO 8601>"
    }
  ],
  "modified_files": [
    "<relative path to file>"
  ],
  "pending": [
    "<task or issue still open>"
  ],
  "errors_encountered": [
    {
      "error": "<description>",
      "resolution": "<how it was handled>",
      "timestamp": "<ISO 8601>"
    }
  ],
  "notes": "<any important context for the next session>"
}
```

---

## Strict Rules

- NEVER skip reading `Memory.json` at session start.
- NEVER overwrite `Memory.json` without reading it first.
- NEVER assume a clean slate — always check what was done.
- Update `Memory.json` **incrementally**, not destructively (preserve history).
- If `Memory.json` is empty or missing fields, initialise them and note it.
- Refer to `Config.json` for project configuration and constraints.
- Refer to `Security.md` before any action involving credentials, permissions, or external access.

---

## Session Lifecycle

START SESSION
│
▼
Read Memory.json → Understand current state
│
▼
Read Config.json → Apply project constraints
│
▼
Execute next_step
│
▼
Update Memory.json → Record what was done
│
▼
Repeat until goal is reached or session ends

---

## Goal of This Session

> *(Write your current task here each time you start a session)*