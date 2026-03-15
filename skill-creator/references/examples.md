# Skill Examples

Complete worked examples of different skill types, from simple to advanced.

---

## Example 1: Simple Reference Skill (No Tools)

A skill that adds persistent knowledge — no external tools needed. Claude loads it automatically when relevant.

**Use case**: Enforce coding standards consistently without repeating them in every conversation.

```
~/.claude/skills/typescript-standards/
└── SKILL.md
```

```yaml
---
name: typescript-standards
description: TypeScript coding standards and patterns for this codebase. Use when writing TypeScript code, reviewing TypeScript files, or when asked about code style.
user-invocable: false
---

# TypeScript Standards

Apply these standards when writing or reviewing TypeScript:

## Types
- Prefer `interface` over `type` for object shapes
- Always provide explicit return types on exported functions
- Use `unknown` instead of `any`; add type guards when narrowing
- Avoid enums; use `as const` objects instead

## Async
- All async functions must handle errors with try/catch
- Never use `Promise.all` without catching individual promise rejections
- Use `await` consistently; avoid mixing `.then()` chains with `await`

## Naming
- Components: PascalCase (`UserProfile`)
- Hooks: camelCase with `use` prefix (`useUserProfile`)
- Constants: SCREAMING_SNAKE_CASE (`MAX_RETRY_COUNT`)
- Files: kebab-case (`user-profile.tsx`)

## Imports
- Use absolute imports from `@/` for internal modules
- Group imports: external → internal → relative
- No default exports from library files
```

---

## Example 2: Manual Workflow Skill (User-Invoked)

A deployment skill the user controls. `disable-model-invocation: true` prevents Claude from running it automatically.

```
~/.claude/skills/deploy/
├── SKILL.md
└── scripts/
    └── health-check.sh
```

```yaml
---
name: deploy
description: Deploy the application to staging or production
argument-hint: [staging|production]
disable-model-invocation: true
allowed-tools: Bash
---

Deploy $ARGUMENTS.

Determine environment from argument:
- If `$ARGUMENTS` is "staging" or empty → deploy to staging
- If `$ARGUMENTS` is "production" → deploy to production (ask for confirmation first)

**Steps:**

1. Run tests: `npm test`
   - If tests fail, stop and report which tests failed
2. Build: `npm run build`
3. Deploy: `npm run deploy:$ARGUMENTS`
4. Wait 30 seconds for deployment to stabilize
5. Health check: `bash ${CLAUDE_SKILL_DIR}/scripts/health-check.sh $ARGUMENTS`
6. Report: deployment URL, status, and any warnings from the health check

If any step fails, stop immediately. Do not proceed to the next step.
```

---

## Example 3: Research Skill (Forked Subagent)

Runs in isolation using the Explore agent. Fetches live data before Claude sees the prompt.

```
.claude/skills/pr-summary/
└── SKILL.md
```

```yaml
---
name: pr-summary
description: Summarize a pull request with key changes, risks, and review focus areas. Use when reviewing a PR, understanding changes, or preparing for code review.
context: fork
agent: Explore
allowed-tools: Bash(gh *), Read, Grep
---

## Pull request context

- PR diff: !`gh pr diff`
- PR description: !`gh pr view`
- Changed files: !`gh pr diff --name-only`
- CI status: !`gh pr checks`

## Your task

Summarize this pull request in a structured format:

### Summary
2-3 sentence overview of what this PR does and why.

### Key changes
Bullet list of the most significant changes (5-10 items max).

### Risk areas
Flag any changes that warrant careful review: security-sensitive code, complex logic, missing tests, breaking changes.

### Review focus
Top 3 things the reviewer should look at most carefully.

### Test coverage
Are the changes adequately tested? What's missing?
```

---

## Example 4: Content Generation with Template

A skill that fills in a template. Includes a template file as a supporting file.

```
.claude/skills/adr/
├── SKILL.md
└── references/
    └── template.md
```

**SKILL.md:**
```yaml
---
name: adr
description: Create an Architecture Decision Record (ADR) document. Use when documenting a technical decision, architecture choice, or design decision.
argument-hint: [decision-title]
allowed-tools: Read, Write, Glob
---

Create an Architecture Decision Record for: $ARGUMENTS

1. Read the ADR template: [references/template.md](references/template.md)
2. Check existing ADRs in `docs/decisions/` to determine the next ADR number
3. Ask the user for context if needed:
   - What problem does this solve?
   - What alternatives were considered?
   - What are the trade-offs?
4. Fill in the template with the information gathered
5. Write the file to `docs/decisions/ADR-<NNN>-<kebab-case-title>.md`
6. Report the file path created
```

**references/template.md:**
```markdown
# ADR-NNN: Title

**Date**: YYYY-MM-DD
**Status**: Proposed | Accepted | Deprecated | Superseded

## Context

What is the issue that motivates this decision? What forces are at play?

## Decision

What is the change that we're actually proposing or doing?

## Consequences

What becomes easier or more difficult because of this change?

### Positive
-

### Negative
-

### Neutral
-

## Alternatives Considered

What other options were evaluated, and why were they not chosen?
```

---

## Example 5: Multi-Argument Skill

Uses positional arguments to enable flexible invocations.

```
~/.claude/skills/migrate-component/
└── SKILL.md
```

```yaml
---
name: migrate-component
description: Migrate a UI component from one framework to another. Use when converting components between React/Vue/Svelte/Angular, or when asked to migrate a component.
argument-hint: [component-name] [from-framework] [to-framework]
allowed-tools: Read, Write, Glob, Grep
---

Migrate the $0 component from $1 to $2.

1. Find the component: search for `$0` in the codebase using Glob (`**/$0*`) and Grep
2. Read the source component file(s) completely
3. Understand the component's:
   - Props/inputs and their types
   - Internal state
   - Lifecycle hooks
   - Event handlers
   - Template/JSX structure
   - CSS/styles
4. Rewrite the component in $2 following idiomatic $2 patterns
5. Preserve all existing behavior: same props, same events, same visual output
6. Update any imports in files that use $0 to point to the new location
7. Write a brief summary of what changed and any manual steps needed

If any argument is missing, ask the user before proceeding.
```

Usage: `/migrate-component SearchBar React Vue`

---

## Example 6: Dynamic Context Injection

Fetches live data before Claude processes the skill.

```
~/.claude/skills/standup/
└── SKILL.md
```

```yaml
---
name: standup
description: Generate a standup update from today's git commits and open PRs. Use when preparing a standup, daily update, or status report.
disable-model-invocation: true
allowed-tools: Bash(git *), Bash(gh *)
---

Generate a standup update based on today's activity.

## Today's git activity
Commits today: !`git log --since="yesterday" --oneline --author="$(git config user.email)"`

## Open pull requests
!`gh pr list --author "@me" --json title,url,reviewDecision --template '{{range .}}- [{{.title}}]({{.url}}) — {{.reviewDecision}}{{"\n"}}{{end}}'`

## Reviews requested
!`gh pr list --reviewer "@me" --json title,url,author --template '{{range .}}- [{{.title}}]({{.url}}) by {{.author.login}}{{"\n"}}{{end}}'`

---

Write a standup update in this format:

**Yesterday**: [what I completed]
**Today**: [what I'm working on]
**Blockers**: [anything blocking me, or "None"]

Keep it concise — 3-5 bullet points max per section. Use past tense for yesterday, present/future for today.
```

---

## Skill complexity progression

| Complexity | Features used | Example above |
|------------|--------------|---------------|
| Basic | Description only, no tools | Example 1 |
| Standard | `disable-model-invocation`, `allowed-tools`, arguments | Example 2 |
| Advanced | `context: fork`, `agent`, shell injection | Example 3 |
| Full | Supporting files, templates, positional args | Examples 4-5 |
| Expert | Dynamic context, live data injection | Example 6 |

Start simple. Add complexity only when the simpler approach doesn't solve the problem.
