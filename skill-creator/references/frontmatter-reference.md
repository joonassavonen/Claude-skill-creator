# YAML Frontmatter Complete Reference

All available fields for Claude skill `SKILL.md` frontmatter blocks.

---

## Minimal valid SKILL.md

```yaml
---
name: my-skill
description: Does X. Use when Y.
---

Instructions here.
```

Only `description` is strongly recommended. Everything else is optional.

---

## Complete field reference

### `name`
- **Type**: string
- **Required**: No (defaults to directory name)
- **Constraints**: Lowercase letters, numbers, hyphens only. Max 64 characters. Cannot contain "claude" or "anthropic". No spaces, underscores, or capitals.
- **Effect**: Becomes the `/slash-command` name
- **Examples**: `my-skill`, `deploy-app`, `code-review-typescript`

```yaml
name: analyze-pr
```

---

### `description`
- **Type**: string
- **Required**: Strongly recommended
- **Constraints**: Max 1024 characters. No XML angle brackets (`<` `>`).
- **Effect**: Claude reads this to decide when to automatically load the skill. Must include both WHAT the skill does and WHEN (trigger phrases).
- **Progressive disclosure**: Only this field is always loaded into context. Full SKILL.md body loads only when skill is invoked.

**Good description structure:**
```
[What the skill does]. Use when [trigger phrases users would naturally say].
```

```yaml
description: Analyzes pull requests and generates a structured review with severity-rated findings. Use when reviewing a PR, checking code quality, or when asked to "review this PR", "check the code", or "look at these changes".
```

---

### `argument-hint`
- **Type**: string
- **Required**: No
- **Effect**: Shown in the `/` autocomplete menu to hint at expected arguments
- **Examples**: `[issue-number]`, `[filename] [format]`, `[branch-name]`

```yaml
argument-hint: [issue-number]
```

---

### `disable-model-invocation`
- **Type**: boolean
- **Default**: `false`
- **Effect**: When `true`, Claude cannot trigger the skill automatically. Only user can invoke with `/skill-name`. Description is NOT loaded into context.
- **Use for**: Destructive operations, deployments, actions with side effects, anything where timing matters

```yaml
disable-model-invocation: true
```

---

### `user-invocable`
- **Type**: boolean
- **Default**: `true`
- **Effect**: When `false`, skill is hidden from the `/` menu. Claude can still invoke it automatically. Description IS loaded into context.
- **Use for**: Background knowledge skills, context that should load silently

```yaml
user-invocable: false
```

---

### Invocation control matrix

| `disable-model-invocation` | `user-invocable` | User can invoke | Claude can invoke | In context |
|---------------------------|-----------------|-----------------|-------------------|------------|
| false (default) | true (default) | Yes | Yes | Description always loaded |
| true | true (default) | Yes | No | Description NOT loaded |
| false (default) | false | No | Yes | Description always loaded |
| true | false | No | No | Never loaded (useless combo) |

---

### `allowed-tools`
- **Type**: string (comma-separated tool names)
- **Required**: No
- **Effect**: Claude can use these tools without per-use permission prompts when this skill is active
- **Available tools**: `Read`, `Write`, `Edit`, `Bash`, `Glob`, `Grep`, `Agent`, `WebFetch`, `WebSearch`, `NotebookEdit`
- **Scoped Bash**: Use `Bash(command *)` to allow only specific commands

```yaml
# Allow all listed tools
allowed-tools: Read, Grep, Glob

# Allow only specific bash commands
allowed-tools: Read, Bash(gh *), Bash(npm test)

# Allow bash broadly (use carefully)
allowed-tools: Bash, Read, Write
```

---

### `model`
- **Type**: string (model ID)
- **Required**: No
- **Effect**: Override the model used when this skill is active
- **Examples**: `claude-opus-4-6`, `claude-sonnet-4-6`, `claude-haiku-4-5-20251001`

```yaml
model: claude-opus-4-6
```

---

### `context`
- **Type**: string
- **Required**: No
- **Values**: `fork`
- **Effect**: When set to `fork`, the skill runs in an isolated subagent with no access to conversation history. Skill content becomes the subagent's prompt.
- **Use for**: Research tasks, long-running analysis, tasks that should not modify conversation context

```yaml
context: fork
```

---

### `agent`
- **Type**: string
- **Required**: No (only meaningful with `context: fork`)
- **Values**: `Explore`, `Plan`, `general-purpose`, or any custom agent name from `.claude/agents/`
- **Effect**: Specifies which subagent type to run when `context: fork` is set
- **Default**: `general-purpose`

| Agent | Best for |
|-------|----------|
| `Explore` | Read-only research, codebase exploration, analysis |
| `Plan` | Architecture planning, design decisions |
| `general-purpose` | Any task requiring file reads and writes |

```yaml
context: fork
agent: Explore
```

---

### `hooks`
- **Type**: object
- **Required**: No
- **Effect**: Define lifecycle hooks scoped to this skill's execution
- **See**: Hooks documentation for full configuration format

```yaml
hooks:
  PostToolUse:
    - matcher: "Write|Edit"
      hooks:
        - type: command
          command: "npm run lint"
```

---

## Dynamic substitutions

Use these placeholders anywhere in your SKILL.md content (including instructions, not just frontmatter):

| Placeholder | Description | Example |
|-------------|-------------|---------|
| `$ARGUMENTS` | All text after the skill name when invoked | `/fix-bug null pointer error` → `null pointer error` |
| `$ARGUMENTS[0]` or `$0` | First argument (space-separated) | `/migrate SearchBar React Vue` → `SearchBar` |
| `$ARGUMENTS[1]` or `$1` | Second argument | → `React` |
| `$ARGUMENTS[2]` or `$2` | Third argument | → `Vue` |
| `${CLAUDE_SESSION_ID}` | Current session UUID | `abc123-...` |
| `${CLAUDE_SKILL_DIR}` | Absolute path to skill directory | `/home/user/.claude/skills/my-skill` |
| `` !`command` `` | Shell output injected before Claude sees content | `` !`gh pr diff` `` → actual diff text |

**Shell injection example** (dynamic context fetched before Claude runs):
```yaml
---
name: pr-review
description: Review the current pull request
context: fork
agent: Explore
allowed-tools: Bash(gh *)
---

## Pull request data
- Diff: !`gh pr diff`
- Comments: !`gh pr view --comments`
- Changed files: !`gh pr diff --name-only`

Review this pull request for bugs, style issues, and improvement opportunities.
```

---

## Complete example with all common fields

```yaml
---
name: release-notes
description: Generate release notes from git commits since the last tag. Use when preparing a release, writing release notes, or summarizing changes.
argument-hint: [version-number]
disable-model-invocation: true
allowed-tools: Bash(git *), Read, Write
---

Generate release notes for version $ARGUMENTS.

1. Run `git log $(git describe --tags --abbrev=0)..HEAD --oneline` to get commits since last tag
2. Categorize commits into: Features, Bug Fixes, Breaking Changes, Internal Changes
3. Write release notes to `CHANGELOG.md` using the format in [references/changelog-format.md](references/changelog-format.md)
4. Print the release notes to the console

If no version argument is provided, ask the user for the version number.
```
