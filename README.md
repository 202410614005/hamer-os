# Hamer OS — Your Autonomous Digital Employee

**Built by [Hamza Erhan](https://github.com/202410614005)**

> *Most AI tools are answering machines. Hamer OS is a thinking machine that works while you sleep.*

![Status](https://img.shields.io/badge/status-live-brightgreen) ![Operations](https://img.shields.io/badge/operations-4%20active-blue) ![Review Loop](https://img.shields.io/badge/ARIS%20review%20loop-tested-purple) ![Research](https://img.shields.io/badge/research%20notes-4%20in%202%20days-orange) ![ECC Rules](https://img.shields.io/badge/ECC%20rules-114-red)

---

## What It Is

Hamer OS is a 4-layer autonomous AI agent architecture that runs on your machine, monitors the world, reviews its own work, and builds a searchable knowledge base — all without you lifting a finger. It's not a SaaS product. It's not a chatbot wrapper. It's an operating system for intelligent automation, built directly on Claude Code CLI.

---

## The Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        HAMER OS  v1.0                           │
│                  Autonomous Digital Employee                     │
└─────────────────────────────────────────────────────────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
          ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────────┐
│   LAYER 1       │  │   LAYER 2       │  │   LAYER 3           │
│   ÇEKIRDEK      │  │   DUYULAR       │  │   DİSİPLİN          │
│   (Core)        │  │   (Senses)      │  │   (Quality Gate)    │
│                 │  │                 │  │                     │
│ Claude Code CLI │  │ 8× MCP Servers  │  │ ARIS Review Loop    │
│ CLAUDE.md       │  │ Playwright      │  │ ECC 114 Rules       │
│ ECC Workflow    │  │ GitHub MCP      │  │ PreToolUse Hooks    │
│ Sonnet + Haiku  │  │ Notion / Trello │  │ PostToolUse Hooks   │
└────────┬────────┘  └────────┬────────┘  └──────────┬──────────┘
         │                    │                       │
         └────────────────────┼───────────────────────┘
                              │
                              ▼
               ┌──────────────────────────┐
               │   LAYER 4                │
               │   HAFIZA (Memory)        │
               │                         │
               │  Obsidian Wiki Vault     │
               │  INBOX.md (daily brief)  │
               │  log.md (audit trail)    │
               │  research/ (knowledge)   │
               │  review_queue/ (ARIS)    │
               └──────────────────────────┘
```

---

## Why This Exists

Every AI tool I tried had the same failure mode: **it forgot everything the moment the session ended.**

- ChatGPT: brilliant in the moment, amnesia by morning
- Copilot: great at line completion, zero strategic awareness
- Generic agents: hallucinate their own file paths, write to temp dirs, ignore your standards

Hamer OS solves this with **persistent memory** (Obsidian vault), **enforced discipline** (114 ECC rules + ARIS review), and **autonomous senses** (Playwright + 8 MCP servers that scrape, sync, and report while you're offline).

The result: an agent that knows your codebase, follows your standards, audits its own output, and leaves you a morning briefing in your inbox.

---

## The Architecture (Layer by Layer)

**Layer 1 — Çekirdek (Core):** Claude Code CLI running in terminal with a hardcoded `CLAUDE.md` constitution. The agent always reads the constitution before acting — no hallucinated behavior, no silent failures.

**Layer 2 — Duyular (Senses):** Eight MCP servers extend the agent's reach: GitHub, Notion, Trello, Google Drive, Playwright, filesystem, and more. The agent can read pull requests, update kanban boards, and scrape live websites autonomously.

**Layer 3 — Disiplin (Quality Gate):** Every code write triggers the ARIS cross-model review loop. Sonnet writes, Haiku reviews on a 0–10 rubric (syntax / logic / security / style). Nothing is marked complete until score ≥ 6. 114 ECC rules enforce style, security, and testing standards across 21 languages.

**Layer 4 — Hafıza (Memory):** An Obsidian vault serves as the second brain. Every operation is logged, every research note is cross-linked, and every morning a human-readable INBOX.md is waiting with overnight findings.

---

## What It Does Daily

**Morning (when you open your laptop):**
1. `INBOX.md` has a table of overnight operations — each row is `date | operation | summary | unread`
2. You mark rows as `read` and queue follow-ups
3. New research notes are cross-linked in `index.md`

**Throughout the day (autonomous):**
- Hacker News AI scanner runs at 09:00 → filters AI/agent/LLM headlines ≥ 50 points → drops a research note
- GitHub trending scanner watches AI repos → logs new entries
- MCP docs sync keeps tool documentation current
- Wiki compaction runs every 20 entries to prevent index bloat

**Code review loop (on every edit):**
```
You write code → PostToolUse hook fires → review_queue/*.REVIEW_STATE.json created
→ Haiku persona reviews → score ≥ 6 → approved → you continue
                       → score < 6 → rejected → Sonnet fixes → re-review
```

---

## Tech Stack

| Component | Technology | Why |
|-----------|-----------|-----|
| Core runtime | Claude Code CLI (Sonnet 4.6) | Terminal-native, hooks, MCP, persistent sessions |
| Code reviewer | Claude Haiku 4.5 | Fast, cost-efficient cross-model review |
| Web automation | Playwright MCP | Headless browser for live data scraping |
| Source control | GitHub MCP | Repo ops, PR creation, code search |
| Knowledge base | Obsidian Markdown Vault | Native `[[wikilinks]]`, offline-first, zero lock-in |
| Productivity | Notion + Trello MCP | Task sync, kanban, project tracking |
| Safety layer | ECC 114 rules | 21 languages/frameworks, enforced before every write |
| Review system | ARIS loop | Autonomous review + iteration, dual-gate (score + verdict) |
| Pre-commit guard | block-dangerous-commands.js | Blocks rm -rf, force push main, secret leaks |
| Secret shield | protect-secrets.js | 30+ patterns: .env, SSH keys, AWS creds, API tokens |
| Auto staging | auto-stage.js | Git stages every Claude edit automatically |
| Auto verify | auto-verify.js | Runs lint + tests after every source file edit |

---

## Quick Start

```powershell
# 1. Clone and enter
git clone https://github.com/202410614005/hamer-os.git
Set-Location hamer-os

# 2. Install Claude Code CLI (if not already installed)
npm install -g @anthropic-ai/claude-code

# 3. Copy hooks to your Claude config and launch
Copy-Item hooks\* $HOME\.claude\hooks\ -Recurse
claude
```

> **Prerequisites:** Node.js 18+, Claude Code CLI, a valid `ANTHROPIC_API_KEY` in your environment.

---

## Project Structure

```
hamer-os/
├── docs/
│   ├── ARCHITECTURE.md      # Why each technology was chosen
│   └── CLAUDE.md            # Agent constitution (the law)
├── hooks/
│   ├── review-state.js      # ARIS review queue writer
│   └── hook-scripts/
│       ├── pre-tool-use/
│       │   ├── block-dangerous-commands.js
│       │   └── protect-secrets.js
│       └── post-tool-use/
│           ├── auto-verify.js
│           └── auto-stage.js
├── operations/
│   ├── index.md             # Operations registry
│   └── hacker-news-ai.md   # HN scraper runbook
└── README.md
```

---

## Status

| Milestone | State |
|-----------|-------|
| Core agent loop (CLAUDE.md + ECC) | ✅ Live |
| ARIS cross-model review loop | ✅ Tested |
| Hacker News AI scanner | ✅ Live — 4 matches on first run |
| INBOX morning briefing system | ✅ Live |
| GitHub trending scanner | 🔄 Runbook ready |
| MCP docs sync | 🔄 Runbook ready |
| Scheduled cron operations | 📋 Planned |

**Research notes produced in first 48 hours:** 4 (HN scan, GitHub trending, ARIS integration, MCP introduction)

---

## Philosophy

This project is built on three rejections:

1. **Reject amnesia.** Every agent action is logged. Every finding is cross-linked. The system remembers so you don't have to.
2. **Reject blind trust.** No code ships without a second model reviewing it. ARIS exists because the agent that writes is the worst judge of what it wrote.
3. **Reject black boxes.** Every hook, every rule, every operation is a plain markdown or JavaScript file you can read, fork, and understand in five minutes.

---

*Hamer OS is a personal project. It is not affiliated with Anthropic.*
