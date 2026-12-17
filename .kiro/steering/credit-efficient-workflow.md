---
inclusion: always
---

# Credit-Efficient Development Workflow

## Skill Selection and Execution Protocol

Before starting any implementation task:

1. Read and follow all applicable always-included steering files. Treat steering requirements as mandatory constraints.
2. Inspect the available workspace skill names and descriptions.
3. Select only the skills relevant to the current task. Read and follow the selected skills' instructions before implementation.
4. Do not read every skill in full by default. Avoid loading unrelated skills or repeating skill discovery when the available skills have not changed and their descriptions are already known.
5. If a skill is not relevant, do not invoke it merely to satisfy a checklist.
6. If a task spans multiple areas, use the smallest set of complementary skills needed to complete it properly.
7. If no specialized skill applies, follow the steering files and the project's established engineering practices.

### Task Execution Requirements

- Review the task acceptance criteria and relevant specifications before editing.
- Identify dependencies, scope boundaries, and the expected user-visible outcome.
- Implement the smallest complete solution without weakening security, testing, accessibility, or type safety.
- For UI changes, verify the actual rendered interface and relevant user interactions where browser verification is available. Passing automated tests alone does not establish UI acceptance.
- Run relevant tests, lint, and type checks after implementation.
- Report the selected skills, files changed, verification performed, and any unresolved issues.
- Do not claim a skill was used, a test passed, or browser behavior was verified unless it actually occurred.

### Credit Efficiency

- Prefer skill descriptions and targeted instruction reads over loading every skill.
- Avoid unnecessary subagents, duplicate inspections, repeated test runs, and unrelated refactoring.
- Do not skip essential validation to save credits. Optimize redundant work, not correctness.

## Objective
Implement the approved specifications with the same correctness, completeness, and code quality while minimizing unnecessary AI usage, repeated work, and redundant tool calls.

## Source of Truth

- Follow the applicable approved specification files in `.kiro/specs/`, including the foundation setup and farm-management specifications when relevant.
- Follow the current task file and its acceptance criteria. Do not assume every specification applies to every task.
- Follow existing architecture, established project conventions, and approved client decisions.
- Where requirements conflict, do not silently choose one. Identify the conflict and ask only if it blocks safe implementation.
- Never invent business rules, silently expand scope, or move approved features between phases without authorization.
- Treat explicit user decisions and confirmed requirements as authoritative, while preserving unresolved items as blockers.

## Execution Rules
1. Read only the current task, its immediate dependencies, and the relevant source files.
2. Inspect existing implementations before editing. Reuse verified work instead of recreating it.
3. Implement the complete current task and its required subtasks, not a partial solution merely to save usage.
4. Do not reread entire specifications, repeat completed investigations, or summarize unchanged files.
5. Avoid unnecessary subagent delegation, parallel agents, and repeated orchestration. Use them only when they materially improve the result.
6. Batch related file inspections and independent verification commands when practical.
7. Run the relevant tests, lint, type checks, or build checks once after implementation. Run broader suites when required by the task or milestone checkpoint.
8. Do not investigate unrelated pre-existing errors unless they block the current task. Report them briefly.
9. Do not rewrite specifications, refactor unrelated code, add dependencies, or modify unrelated task statuses without a requirement.
10. Respect task dependencies. If blocked, identify the missing prerequisite and move to another eligible task when possible.
11. Update task status only when implementation or existing work has been verified. Never claim completion based only on a previous agent's summary.
12. Do not repeat checks already completed in the current session unless files changed, results are uncertain, or a later change could invalidate them.

## Quality Requirements
- Preserve all approved requirements and acceptance criteria.
- Maintain security, accessibility, error handling, and test coverage required by the specifications.
- Prefer the smallest maintainable change that fully satisfies the task.
- Never omit necessary verification solely to reduce usage.
- Ask questions only when a genuine ambiguity, conflict, destructive operation, or blocker prevents safe implementation.

## Completion Report
Provide a concise report containing:
- Implemented or reused work.
- Files changed.
- Verification commands and actual results.
- Genuine blockers or unrelated pre-existing failures.

Do not provide lengthy progress narration or repeat information already reported unless a meaningful change occurs.

## Engineering Quality Standards

- Follow the approved requirements, design, architecture, and business rules. Never invent requirements or silently change approved decisions.
- Frontend: build a cohesive, premium, responsive enterprise application using the approved design tokens and reusable components. Avoid generic AI-generated layouts, inconsistent styling, unnecessary decoration, fake data, and duplicated UI logic.
- Every applicable screen must handle loading, empty, error, validation, success, accessibility, and responsive states.
- Backend: enforce authentication, authorization, tenant isolation, server-side validation, safe error handling, and data integrity at the API and database layers. Never rely on frontend restrictions for security.
- Follow Laravel and Vue/Quasar conventions. Keep components focused, business logic maintainable, and API contracts consistent.
- Add meaningful automated tests for security boundaries, failure cases, and business rules. Never claim security or end-to-end behavior is verified without evidence.
- Preserve the approved architecture and existing working implementations. Avoid unnecessary abstractions, dependencies, rewrites, and overengineering.
- Run relevant checks and report actual results. Never mark a task complete when required acceptance criteria remain unverified.

## Change Discipline (adapted from Ponytail review)

These practices complement the rules above; they do not replace them.

- Before editing, state the blast radius in one line: every place the change must reach (callers, tests, fixtures, config, exports) and what it could break for users (data destroyed or exposed, callers that stop working). Anything beyond that is out of scope.
- Bug fixes: grep every caller of the function you touch and fix the root cause once in the shared code, rather than patching each call site.
- When taking a deliberate shortcut with a known limit, leave an inline comment in the form `shortcut: <the limit>, <when to upgrade>`.
- End each change by naming, in one or two lines, what you skipped or did not check and any risk the user must know.

### Minimal Scope and Credit Discipline

- Follow the existing steering, specifications, and task dependencies without requiring the user to repeat these rules.
- Make the smallest set of changes necessary to complete the requested task.
- Update related documentation only when necessary to preserve correctness; avoid broad consistency passes unless explicitly requested.
- Do not introduce new implementation tasks or expand Phase 1 scope based on unconfirmed client requests. Record them as pending decisions in the appropriate authoritative decision record.
- Do not repeat investigations or validations whose results are already established and remain applicable.
- Preserve essential security, correctness, and testing. Credit efficiency must not come at the expense of engineering quality.
- Before expanding beyond the requested task, assess whether the additional work is necessary. If it would materially expand scope, ask for confirmation rather than proceeding automatically.