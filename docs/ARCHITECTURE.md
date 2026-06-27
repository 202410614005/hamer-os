# Architecture Decisions

> Why these technologies, and not the obvious alternatives.

---

## Claude Code CLI — Terminal Freedom

**The choice:** Claude Code CLI over a web UI, API wrapper, or LangChain agent.

**Why it matters:** The CLI runs in your terminal, which means it shares your filesystem, your environment variables, your SSH keys, and your git history — with zero configuration. Every tool call is visible in your shell. Every file edit is a real file. There's no sandboxing layer translating between the agent's world and yours.

Alternatives like LangChain or AutoGPT require you to configure tool adapters, manage API wrappers, and debug a framework on top of a model on top of your system. Claude Code's architecture is: model → tools → your machine. One less layer means one less failure mode.

**The killer feature:** Hooks. Claude Code's `PreToolUse` and `PostToolUse` hooks let you intercept every tool call with a Node.js script. This is how Hamer OS enforces security (block-dangerous-commands), protects secrets (protect-secrets), auto-stages edits (auto-stage), and triggers the ARIS review loop (review-state) — all without the agent needing to know these guards exist.

---

## MCP (Model Context Protocol) — The Universal Tool Bridge

**The choice:** MCP over custom tool implementations.

**Why it matters:** MCP is an open protocol. When a new service ships an MCP server, you get the integration for free — no new code, no new API client, no breaking changes to handle. Hamer OS connects to GitHub, Notion, Trello, Google Drive, Playwright, and the filesystem through the same protocol. Adding a new sense (say, Linear or Slack) is a config change, not a development sprint.

MCP also enforces a clean separation: the agent doesn't know how tools are implemented, only what they can do. This means you can swap a local Playwright MCP for a cloud browser MCP without changing a single line of agent logic.

---

## ARIS Review Loop — Closing the Blind Spot

**The choice:** Cross-model review (Sonnet writes, Haiku reviews) over single-model self-review.

**Why it matters:** A model that writes code is the worst possible reviewer of the same code. It has the same biases, the same blind spots, and it knows what it intended — which makes it easy to miss what it actually wrote.

ARIS (Autonomous Review and Iteration System) uses a different model in a different role. Haiku scores on four axes: syntax, logic, security, style. It cannot see the intent — only the output. This is structurally similar to how code reviews work in engineering teams: the author explains nothing; the reviewer reads what's there.

**The dual-gate rule:** A review cycle only closes when *both* conditions are met:
- Score ≥ 6/10
- Verdict: "ready" or "almost"

A score of 7 with verdict "needs-work" keeps the loop open. This prevents the agent from gaming the rubric on individual axes while leaving systemic issues unaddressed.

**Cost note:** Haiku is used deliberately for the reviewer role. It's ~3× cheaper than Sonnet and fast enough for inline review. The cost of a full review cycle (Sonnet write + Haiku review) is comparable to a single Sonnet write.

---

## Obsidian — Markdown-Native, Zero Lock-in

**The choice:** Obsidian over Notion, Confluence, or a database.

**Why it matters:** Obsidian stores everything as plain `.md` files on your filesystem. The agent can read, write, and link notes using the same file tools it uses for code — no API, no authentication, no rate limits, no sync failures.

`[[wikilinks]]` are the key primitive. When the agent creates a research note, it links it to related concepts in the same operation. This builds a knowledge graph that gets denser over time, not a flat list of documents.

**The Obsidian bet:** If Obsidian disappears tomorrow, your knowledge base is still 100% readable. Every file is standard markdown. The `[[link]]` syntax is two square brackets — trivially parseable by any tool. No lock-in is the strongest form of durability.

---

## ECC — 114 Rules Across 21 Languages

**The choice:** ECC (Everything Claude Code) rule system over ad-hoc prompting.

**Why it matters:** Prompting an agent to "write clean code" produces different results every session. ECC encodes specific, enforceable standards as markdown files that the agent reads before writing code. The rules cover: immutability, single responsibility, explicit error handling, test-first development, no magic numbers, no hardcoded secrets.

**The 114 number matters:** Rules exist for TypeScript, Python, Go, Rust, Swift, React, Vue, Angular, Nuxt, Java, Kotlin, C++, C#, Dart, F#, Perl, PHP, Ruby, web, ArkTS, and a language-agnostic common layer. This means the agent applies the same discipline whether it's writing a Python scraper, a TypeScript hook, or a Go microservice.

**Language-specific overrides:** When common rules conflict with language idioms (e.g., Go's idiomatic pointer mutation vs. the common immutability rule), language-specific files win. Rules are layered, not flattened.

---

## The Hook System — Enforcement at the Boundary

**The choice:** Hook-based enforcement over instruction-based enforcement.

**Why it matters:** You cannot reliably instruct an agent not to do something. Instructions are soft constraints — they work until the model finds a creative interpretation, a long context window starts compressing, or a subtle prompt triggers an unexpected behavior.

Hooks are hard constraints. `block-dangerous-commands.js` runs *before* every Bash call and returns a `deny` decision if the command matches a dangerous pattern. The agent cannot override this. It cannot argue its way around it. The deny happens at the tool execution layer, not the reasoning layer.

This is the architectural insight: **put safety at the boundary, not in the prompt.**

**Pattern coverage:**
- `block-dangerous-commands.js`: 21 patterns across critical/high/strict severity — rm -rf, force push main, fork bombs, secret exposure
- `protect-secrets.js`: 30+ file and bash patterns — .env, SSH keys, AWS credentials, .npmrc, Docker config, exfiltration via curl/scp/rsync
- `auto-verify.js`: Runs lint + tests on every source file edit. Exits 2 on failure, which Claude Code treats as a blocking error.
- `auto-stage.js`: Stages every Claude edit to git automatically. Makes `git diff --staged` the ground truth for what changed.

---

## Design Principles

1. **Persistence over capability.** A less capable agent that remembers everything beats a brilliant agent with session amnesia.
2. **Enforcement over instruction.** Hard constraints at the tool layer beat soft constraints in the prompt.
3. **Dual-model review over self-review.** Two models with different roles catch more bugs than one model in both roles.
4. **Plain files over databases.** Markdown files that outlive any tool beat database schemas that require migration.
5. **Open protocol over custom integration.** MCP's universal interface beats N proprietary adapters.
