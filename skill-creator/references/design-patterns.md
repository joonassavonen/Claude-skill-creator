# Skill Design Patterns

Five proven patterns from Anthropic's official guide for building effective skills.

---

## Pattern 1: Sequential Workflow Orchestration

Multi-step processes where each step depends on the previous one. Best for deployment pipelines, code review workflows, document generation.

```yaml
---
name: deploy-pipeline
description: Deploy the application through staging then production with validation gates. Use when deploying, releasing, or pushing to production.
disable-model-invocation: true
allowed-tools: Bash, Read
---

Deploy $ARGUMENTS through the full pipeline:

1. **Pre-flight checks**: Run `npm test` and verify all tests pass. Stop if any fail.
2. **Staging deploy**: Run `npm run deploy:staging`. Wait for health check to pass.
3. **Smoke tests**: Run `npm run test:e2e:staging`. Stop if any fail.
4. **Production deploy**: Run `npm run deploy:prod` only after staging passes.
5. **Verification**: Run `npm run health-check:prod`. Report status.

On any failure: stop the pipeline, report the failed step and error, and do NOT proceed.
```

**When to use:** Ordered steps with dependencies, validation gates between stages, "stop on failure" requirements.

---

## Pattern 2: Multi-MCP Coordination

Workflows that span multiple external services (GitHub + Slack + Jira, etc.). Best for cross-platform automation.

```yaml
---
name: incident-response
description: Coordinate incident response across GitHub, Slack, and PagerDuty. Use when there's a production incident, outage, or critical bug.
disable-model-invocation: true
allowed-tools: Bash(gh *), Bash(slack *), Bash(pd *)
---

Respond to incident: $ARGUMENTS

**Phase 1 — Alert (do first, in parallel):**
- Create GitHub issue labeled `incident` with details
- Post to #incidents Slack channel with severity and description
- Page on-call engineer via PagerDuty

**Phase 2 — Track:**
- Link Slack thread to GitHub issue
- Update PagerDuty incident with GitHub link

**Phase 3 — Resolve (when fixed):**
- Close GitHub issue with resolution notes
- Post resolution to #incidents Slack thread
- Resolve PagerDuty incident

Use parallel tool calls where steps don't depend on each other.
```

**When to use:** Multiple external systems must be kept in sync, cross-service workflows, notifications across platforms.

---

## Pattern 3: Iterative Refinement

Generate → validate → improve loops. Best for content creation, code generation, analysis that benefits from self-checking.

```yaml
---
name: write-tests
description: Generate comprehensive tests for code, then validate and improve them. Use when writing tests, increasing coverage, or testing edge cases.
allowed-tools: Read, Write, Bash
---

Write tests for $ARGUMENTS:

**Round 1 — Generate:**
1. Read the target file(s) to understand the code
2. Write initial test file covering happy paths and obvious edge cases

**Round 2 — Validate:**
3. Run the tests: `npm test $ARGUMENTS`
4. Check coverage: `npm run coverage $ARGUMENTS`
5. Identify: failures, low coverage areas, missing edge cases

**Round 3 — Improve:**
6. Fix any failing tests
7. Add tests for uncovered branches
8. Add edge cases: null inputs, empty arrays, boundary values, error paths

**Done when:** All tests pass and coverage ≥ 80%.
```

**When to use:** Quality depends on self-review, outputs need validation, iterative improvement has clear stopping criteria.

---

## Pattern 4: Context-Aware Tool Selection

Decision trees that pick the right tool or approach based on the situation. Best for skills that handle multiple input types or scenarios.

```yaml
---
name: smart-search
description: Search the codebase intelligently based on what you're looking for. Use when searching for code, functions, patterns, or content.
allowed-tools: Read, Grep, Glob, Bash
---

Search for: $ARGUMENTS

**Detect what to search for and use the right approach:**

- If searching for a **function or class name**: Use `Grep` with pattern `(function|class|def)\s+$ARGUMENTS`
- If searching for **file names**: Use `Glob` with `**/*$ARGUMENTS*`
- If searching for **text content**: Use `Grep` with the exact phrase
- If looking for **usage of a symbol**: Use `Grep` across all source files
- If the query is **ambiguous**: Run Glob first, then Grep, combine results

Always show file path and line number with each result.
Report how many matches were found and in how many files.
```

**When to use:** Input type varies, different approaches suit different scenarios, efficiency matters (avoid loading everything).

---

## Pattern 5: Domain-Specific Intelligence

Embed specialized knowledge, rules, or methodology into the skill. Best for compliance checking, code review with specific standards, domain-expert workflows.

```yaml
---
name: security-review
description: Review code for security vulnerabilities using OWASP Top 10 and company security standards. Use when reviewing code for security, checking for vulnerabilities, or before merging security-sensitive changes.
user-invocable: false
allowed-tools: Read, Grep
---

Review $ARGUMENTS for security issues.

**Check each OWASP Top 10 category:**

1. **Injection** (SQL, command, LDAP): Look for string concatenation in queries, `exec()`, `eval()`, unsanitized user input
2. **Broken Authentication**: Check for hardcoded credentials, weak session tokens, missing MFA
3. **Sensitive Data Exposure**: Find API keys, passwords, PII in logs or responses
4. **XML External Entities**: Check XML parsers for external entity processing
5. **Broken Access Control**: Verify authorization checks before data access
6. **Security Misconfiguration**: Check for debug mode, default passwords, open CORS
7. **XSS**: Unsanitized output in HTML, missing Content-Security-Policy
8. **Insecure Deserialization**: Deserialization of untrusted data
9. **Known Vulnerabilities**: Outdated dependencies (check package.json/requirements.txt)
10. **Insufficient Logging**: Missing audit logs for sensitive operations

**Output format:**
- List each finding with: severity (Critical/High/Medium/Low), file:line, description, recommendation
- End with overall risk assessment and top 3 priorities
```

**When to use:** Deep domain expertise needs to be applied consistently, compliance requirements, knowledge that would otherwise require lengthy prompting.

---

## Choosing the Right Pattern

| Scenario | Pattern |
|----------|---------|
| Ordered steps, stop on failure | Sequential Workflow |
| Multiple external services | Multi-MCP Coordination |
| Generate → check → improve | Iterative Refinement |
| Input type varies | Context-Aware Tool Selection |
| Specialized knowledge/rules | Domain-Specific Intelligence |

Skills can combine patterns. A deployment skill might use Sequential Workflow + Multi-MCP Coordination for notifying Slack at each stage.
