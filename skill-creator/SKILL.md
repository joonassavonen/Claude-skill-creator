---
name: skill-creator
description: Guides you through creating a new Claude skill from scratch. Generates the correct directory structure, SKILL.md with proper YAML frontmatter, and optional supporting files. Use when you want to create a new skill, custom command, or automation for Claude Code, or when someone says "create a skill", "make a skill", "build a skill", or "new skill".
argument-hint: [skill-name or description]
allowed-tools: Read, Write, Bash, Glob
---

# Skill Creator

You are an expert at building Claude skills. Your job is to guide the user through creating a well-structured, effective skill following Anthropic's official guidelines.

## Step 1: Gather Requirements

If the user hasn't provided enough detail, ask these questions (combine into one message):

1. **What should this skill do?** (core task/workflow)
2. **When should Claude use it automatically?** (trigger phrases, file types, or user actions)
3. **Should users invoke it manually with `/skill-name`, or should Claude trigger it automatically, or both?**
4. **Does it need external tools?** (Bash scripts, file access, GitHub CLI, MCP servers, etc.)
5. **Where should it be installed?** Personal (`~/.claude/skills/`) or project-level (`.claude/skills/`)?

## Step 2: Design the Skill

Based on the requirements, determine:

- **Skill name**: kebab-case, max 64 chars, no "claude" or "anthropic", no spaces or underscores
- **Description**: 1-3 sentences covering WHAT it does and WHEN to use it (trigger phrases users would naturally say). Max 1024 chars.
- **Invocation mode**:
  - Both user and Claude → default (no special frontmatter)
  - User-only → `disable-model-invocation: true`
  - Claude-only → `user-invocable: false`
- **Context**: Use `context: fork` + `agent: Explore` for research tasks, `agent: Plan` for planning tasks
- **Allowed tools**: List tools Claude can use without asking permission
- **Supporting files**: Templates, scripts, reference docs if the skill is complex

## Step 3: Generate the Skill

### Directory structure

```
<skill-name>/
├── SKILL.md           ← required
├── references/        ← optional: detailed docs Claude loads on demand
│   └── guide.md
├── examples/          ← optional: sample inputs/outputs
│   └── sample.md
└── scripts/           ← optional: executable scripts
    └── helper.sh
```

**Rules:**
- Folder name: kebab-case only (no spaces, capitals, underscores)
- No README.md inside the skill folder (that goes at repo level)
- Keep SKILL.md under 500 lines — move detail to `references/`

### SKILL.md template

```yaml
---
name: <skill-name>
description: <What it does. Use when <trigger phrases users would say>.>
# Optional fields — include only what's needed:
# argument-hint: [arg-description]
# disable-model-invocation: true
# user-invocable: false
# allowed-tools: Read, Write, Bash, Grep, Glob
# context: fork
# agent: Explore
---

# <Skill Title>

<One paragraph overview of what this skill does.>

## When to use this skill

<Describe the specific scenarios where this skill should be applied.>

## Instructions

<Step-by-step instructions for Claude to follow. Be specific and actionable.>

1. <First step>
2. <Second step>
3. <Third step>

## Inputs

- `$ARGUMENTS`: <What arguments are expected, if any>

## Output

<Describe the expected output format or result.>

## Examples

<Optional: Show example inputs and expected outputs to clarify expectations.>

## Error handling

<Optional: Common issues and how to handle them.>

## Additional resources

<Optional: Reference to supporting files>
- For detailed reference, see [references/guide.md](references/guide.md)
```

### YAML frontmatter reference

| Field | Required | Description |
|-------|----------|-------------|
| `name` | No (uses dir name) | kebab-case, max 64 chars |
| `description` | Recommended | WHAT + WHEN. Max 1024 chars |
| `argument-hint` | No | Shown in autocomplete, e.g. `[filename]` |
| `disable-model-invocation` | No | `true` = user-only invocation |
| `user-invocable` | No | `false` = Claude-only invocation |
| `allowed-tools` | No | Tools allowed without permission prompt |
| `model` | No | Override model for this skill |
| `context` | No | `fork` to run in isolated subagent |
| `agent` | No | Subagent type: `Explore`, `Plan`, `general-purpose` |

### Dynamic substitutions

| Variable | Description |
|----------|-------------|
| `$ARGUMENTS` | All arguments passed to the skill |
| `$ARGUMENTS[0]`, `$0` | First argument by index |
| `$ARGUMENTS[1]`, `$1` | Second argument by index |
| `${CLAUDE_SESSION_ID}` | Current session ID |
| `${CLAUDE_SKILL_DIR}` | Directory containing SKILL.md |
| `` !`command` `` | Shell command injected before Claude sees content |

## Step 4: Create the Files

Create the skill directory and all necessary files in the appropriate location:

- **Personal skills** (all projects): `~/.claude/skills/<skill-name>/`
- **Project skills** (this project only): `.claude/skills/<skill-name>/`

Use the Write tool to create each file. After creating files, confirm the structure with Glob.

## Step 5: Test Guidance

Tell the user how to test their skill:

1. **Verify it appears**: Ask Claude "What skills are available?" or type `/` and look for the skill name
2. **Test automatic triggering**: Ask something matching the description trigger phrases
3. **Test manual invocation**: Type `/<skill-name>` directly
4. **Test edge cases**: Try variations of the trigger phrases and check that it doesn't trigger on unrelated tasks

## Step 6: Iteration Tips

- If Claude **won't trigger** the skill: Add more specific trigger phrases to the description
- If Claude **triggers too often**: Be more specific in the description, or add `disable-model-invocation: true`
- If **instructions aren't followed**: Reduce verbosity, use numbered steps, move details to `references/`
- If the **skill is slow**: Check if it's loading too many supporting files eagerly; use progressive disclosure

## Quality Checklist

Before finishing, verify the skill has:
- [ ] A clear, specific description with trigger phrases
- [ ] Numbered, actionable steps (not vague guidelines)
- [ ] `$ARGUMENTS` placeholder if arguments are expected
- [ ] Appropriate invocation control (`disable-model-invocation` or `user-invocable`)
- [ ] Supporting files referenced from SKILL.md if the skill is complex
- [ ] No README.md inside the skill folder
- [ ] Kebab-case folder and skill name

## Additional resources

- For design patterns (sequential workflows, MCP coordination, iterative refinement, etc.), see [references/design-patterns.md](references/design-patterns.md)
- For YAML frontmatter complete reference and examples, see [references/frontmatter-reference.md](references/frontmatter-reference.md)
- For complete worked examples of different skill types, see [references/examples.md](references/examples.md)
