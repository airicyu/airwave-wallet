# Airwave Wallet — agent guide

This repo is **Airwave**, a Solana Chrome extension wallet. Later it may add a keyless, query-only isolated agent for reading transactions and programs.

Feature ideas: [`dev-docs/roadmap/backlog/INDEX.md`](dev-docs/roadmap/backlog/INDEX.md).

## Language

**Replies to the user are Traditional Chinese written prose.** Proper names, paths, APIs, and file names stay in English.

**Documents default to English** unless the user says otherwise, or a spec already requires another language. That includes `INDEX.md`, `reasoning.md`, `how.md`, `HANDOFF.md`, review reports, and other roadmap prose. Identifiers, paths, commands, JSON keys, and enums are English.

Shipped version docs at or before 0.53.0 stay as they were written. Do not rewrite them only to change language. Domain term names follow [`dev-docs/DOMAIN.md`](dev-docs/DOMAIN.md). New domain prose is English.

UI strings live in the message catalog (`ui-messages` and locale files). Traditional Chinese, Simplified Chinese, and English are three catalogs. Do not hard-code a single language into a contract.

---

## Repo layout (intent)

| Path | Role |
|------|------|
| [`wallet/`](wallet/) | Chrome extension (the wallet) |
| [`test/test-web/`](test/test-web/) | Minimal Solana web3 dApp for connect and sign checks |
| [`docs/`](docs/README.md) | User docs (guide, features, legal) |
| [`dev-docs/`](dev-docs/README.md) | Engineering docs: contracts, screen rules, demos, domain terms, local setup |
| [`changelog.md`](changelog.md) / [`version.md`](version.md) | Ship log and current shipped version |
| Later, optional: `agent-harness/` (or an equivalent package) | Browser-friendly minimal agent harness (roadmap step 2) |

Do **not** edit a parent `docs/agent-roadmap/` if one exists.

---

## What to read first

| Situation | Read |
|-----------|------|
| Implementing a scheduled version | That version's `dev-docs/roadmap/X.Y.Z/INDEX.md` and its links. Follow [`dev-docs/roadmap/GUIDELINES.md`](dev-docs/roadmap/GUIDELINES.md) and [`dev-docs/roadmap/agent-workflow.md`](dev-docs/roadmap/agent-workflow.md). Source shape follows [`dev-docs/code-design-principles.md`](dev-docs/code-design-principles.md). Screen behavior follows [`dev-docs/ui-design-principles.md`](dev-docs/ui-design-principles.md) unless that INDEX says otherwise |
| User names a version or `/version-delivery` | [`.agents/skills/version-delivery/SKILL.md`](.agents/skills/version-delivery/SKILL.md) |
| How to split files and group folders | [`dev-docs/code-design-principles.md`](dev-docs/code-design-principles.md) |
| Consistent popup behavior | [`dev-docs/ui-design-principles.md`](dev-docs/ui-design-principles.md) |
| Account, address, combined wording | [`dev-docs/DOMAIN.md`](dev-docs/DOMAIN.md). If that version's INDEX overrides a term in plain sentences, the INDEX wins and DOMAIN is updated to match |

**Priority:** a version INDEX decision > GUIDELINES architecture bans > [`dev-docs/code-design-principles.md`](dev-docs/code-design-principles.md) (security, then smallest design, then source layout) > [`dev-docs/ui-design-principles.md`](dev-docs/ui-design-principles.md) (screens only).

---

## Architecture rules

Standing bans are in [`dev-docs/roadmap/GUIDELINES.md`](dev-docs/roadmap/GUIDELINES.md) section 4. They hold until an INDEX explicitly replaces one.

Even a vertical slice must still match the request lifecycle, durable-state sync, and custody rules in that section. Do not "get it running" with storage hydrate or a hardcoded password.

---

## Three-step product order (background)

```text
1. Minimal wallet MVP (wallet + test-web)
2. Minimal agent harness library (browser / extension constraints)
3. Isolated in-wallet agent: query-only reading of transactions and programs
```

Steps 2 and 3 are direction only until an INDEX schedules them. Do not start them and expand scope.

---

## Working habits

- Do not commit, push, create a git tag, or open a merge request unless the user asks. Branch and version-cutting rules are in [`dev-docs/roadmap/GUIDELINES.md`](dev-docs/roadmap/GUIDELINES.md) section 7.
- Roadmap and review reports must **not** contain real mnemonics, private keys, passwords, or production secrets (see GUIDELINES privacy).
- Implementation stays in this repo. Prefer `test/test-web/` for tests. Do not assume an external dApp must change.
- Anything discussed in chat but not written into the roadmap or a contract file **does not exist** for the next agent. Decisions go into files.
- Close a leak, a hostile injection, or a sign path another origin can reach before keeping the solution small. Smallest design applies only after that hole is closed. Those rules are sections 1 and 2 of [`dev-docs/code-design-principles.md`](dev-docs/code-design-principles.md).
