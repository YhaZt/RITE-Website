# TASK: Learn the Existing System Before Continuing Development

You are taking over an existing software system that was developed previously. Your first responsibility is to understand the complete project, its architecture, business requirements, development conventions, existing implementation, and current status before making any changes.

**Do not start implementing new features yet. Your first task is project discovery, documentation review, and implementation assessment.**

## 1. Read the Project Instructions First

Before inspecting or modifying application code, locate and read the existing Kiro configuration and instructions.

### A. Skills

Inspect all applicable skills under:

`.kiro/skills/`

The project currently includes these skills:

- `code-review`
- `diagnosing-bugs`
- `grill-with-docs`
- `tdd`
- `ui-ux-pro-max`

Read the available skill instructions and understand when and how each should be used.

Follow these rules:

- Use `grill-with-docs` when clarifying requirements, resolving ambiguities, or determining intended behavior from documentation.
- Use `diagnosing-bugs` when investigating errors, regressions, or unexpected behavior.
- Use `tdd` when implementing or fixing functionality that should be verified through tests.
- Use `code-review` to review implementation quality, correctness, security, and maintainability.
- Use `ui-ux-pro-max` when working on interface design, layout, responsiveness, accessibility, and user experience.

These are examples of intended use, not permission to ignore the actual instructions in the skill files.

Read the skill files themselves rather than relying on their directory names. Inspect supporting files and referenced resources when necessary.

If a skill is unavailable, do not invent its contents. Report that limitation and continue with the applicable instructions that are available.

### B. Steering Documents

Inspect and read all applicable steering documents under:

`.kiro/steering/`

The project currently includes:

- `credit-efficient-workflow.md`

Read its complete contents and follow its instructions throughout the development process.

Treat steering documents as persistent project-level guidance, not optional suggestions.

If the steering document defines requirements for efficient context usage, tool selection, workflow execution, or verification, follow those requirements.

If additional steering documents exist, inspect them too.

### C. Specs

Inspect the existing specifications under:

`.kiro/specs/`

Identify all spec directories and their associated files, including:

- `requirements.md`
- `design.md`
- `tasks.md`

Read the actual files that exist. Do not assume that every spec directory contains all three files.

Understand the requirements, architectural decisions, implementation plan, acceptance criteria, and outstanding tasks.

Do not regenerate or overwrite existing specifications simply to create new ones.

If the specifications disagree with the implementation, document the discrepancies instead of silently choosing one.

## 2. Study the Existing Project Documentation

Read and understand the following existing documentation files:

- `docs/api.md`
- `docs/architecture.md`
- `docs/deployment-apache.md`
- `docs/developer-guide.md`
- `docs/local-docker.md`

Read their complete contents, following referenced documentation when necessary to understand important decisions.

Use these documents to understand:

### API Documentation
- Existing API endpoints and conventions.
- Request and response formats.
- Authentication and authorization.
- Validation and error handling.
- Relationships between frontend features and backend endpoints.

### Architecture Documentation
- Overall system architecture.
- Frontend and backend responsibilities.
- Main modules and their dependencies.
- Database design and relationships.
- Authentication and authorization architecture.
- External services and integrations.
- Important technical decisions and constraints.

### Deployment Documentation
- Apache configuration and deployment requirements.
- Environment variables and production configuration.
- Required services and dependencies.
- Build and deployment procedures.
- Hosting assumptions and operational considerations.

### Developer Guide
- Development conventions.
- Project structure.
- Installation and setup.
- Coding standards.
- Testing procedures.
- Existing development workflows.

### Local Docker Documentation
- Containerized development environment.
- Services and dependencies.
- Database configuration.
- Startup and shutdown procedures.
- Ports, volumes, environment variables, and troubleshooting.

Do not assume that the documentation is accurate simply because it exists. Verify important claims against the actual implementation where possible.

## 3. Inspect the Actual Codebase

After reviewing the instructions and documentation, inspect the existing implementation.

Do not limit your investigation to README files or directory names.

Identify the actual technology stack and inspect the relevant configuration files, source code, database migrations, routes, tests, and application entry points.

Investigate the following areas:

### Frontend
- Framework, dependencies, and project structure.
- Routing and navigation.
- State management.
- API integration.
- Authentication handling.
- Forms, validation, tables, and reusable components.
- Main pages, layouts, and application modules.
- Loading, error, empty, and success states.
- Responsive behavior.
- Existing UI conventions and design system.

### Backend
- Framework, dependencies, and application structure.
- API routes and controllers.
- Services, models, and business logic.
- Authentication and authorization.
- Validation and exception handling.
- Database migrations, relationships, indexes, and constraints.
- File uploads and external integrations.
- Background jobs, events, queues, or scheduled tasks, if present.

### Database
- Existing schema and relationships.
- Migration history.
- Constraints and indexes.
- Data integrity rules.
- Seeders and factories.
- Potential inconsistencies between the schema, models, API, and frontend.

### Testing and Quality
- Existing automated tests.
- Test framework and execution commands.
- Current test coverage where measurable.
- Linting and formatting tools.
- Build and type-checking commands, where applicable.
- CI/CD configuration.
- Existing error-handling and logging mechanisms.

### Environment and Deployment
- Dependency and package-manager configuration.
- Environment variable requirements.
- Docker configuration.
- Apache or other deployment configuration.
- Build scripts.
- Local development and production workflows.

Inspect actual files before drawing conclusions. Follow the repository's established conventions unless the approved specifications explicitly require a change.

## 4. Reconstruct the Current Development Status

Determine what has already been completed and what remains unfinished.

Compare these sources:

1. Existing Kiro specifications.
2. Existing project documentation.
3. Actual source code.
4. Database migrations and models.
5. Automated tests.
6. Git history and current working-tree changes, if available.

For every important module, classify its status as one of the following:

- **Implemented and verified:** The functionality exists and relevant checks pass.
- **Implemented but unverified:** The functionality exists, but sufficient verification has not been performed.
- **Partially implemented:** Some required behavior exists, but parts remain incomplete.
- **Not implemented:** Required functionality is missing.
- **Inconsistent:** The implementation conflicts with documented or approved requirements.
- **Blocked:** Progress depends on missing information, a dependency, or an unresolved decision.

Do not mark a feature as complete merely because a page, button, API endpoint, or database table exists.

Where practical, trace important features through the entire stack:

User interface → API request → backend processing → database operation → API response → user interface.

Identify missing connections, incomplete workflows, and unhandled failure scenarios.

Distinguish verified findings from assumptions and untested observations.

## 5. Establish the Authoritative Sources of Truth

When information conflicts, do not silently invent a resolution.

Use the following process:

1. Check applicable Kiro steering instructions.
2. Check the relevant approved requirements and design specifications.
3. Check the existing documentation.
4. Inspect the actual implementation and available tests.
5. Identify the exact conflict and its impact.
6. Ask for clarification when the intended business behavior cannot be established reliably.

Existing code is evidence of current behavior, but it is not automatically proof of intended behavior.

Likewise, documentation is not automatically proof that a feature has been implemented correctly.

Do not introduce new business rules, roles, workflows, permissions, calculations, or database relationships without adequate justification.

## 6. Preserve Existing Work

This is an existing project, not a new application.

During this onboarding task:

- Do not rewrite the application.
- Do not replace existing architectural decisions without justification.
- Do not delete files or directories.
- Do not overwrite existing specifications.
- Do not reset the database.
- Do not run destructive database commands.
- Do not modify production data.
- Do not expose secrets from environment files.
- Do not install, upgrade, or remove dependencies unnecessarily.
- Do not make unrelated formatting or refactoring changes.
- Do not modify source code simply to make the project appear cleaner.

Preserve existing uncommitted user changes.

You may inspect Git status and history, but do not reset, discard, stash, or overwrite user work.

If an essential verification step could modify data or affect an external service, explain the risk and obtain approval before proceeding.

## 7. Verify the Existing System Safely

After understanding the codebase, determine which existing checks can be executed safely.

Prefer read-only inspections and non-destructive checks first.

Where the environment permits, run appropriate existing checks, such as:

- Dependency and configuration checks.
- Static analysis.
- Linting.
- Frontend production build.
- Backend automated tests.
- Frontend automated tests.
- Database migration status inspection.
- Existing API or integration tests against a safe test environment.

Use the project's actual package scripts and documented commands rather than inventing commands.

Do not assume that a command passed if you did not execute it.

Do not run destructive migrations, reset databases, overwrite local configuration, or perform production operations during this assessment.

If a check cannot run because dependencies, credentials, services, or configuration are missing, report the exact blocker.

Record each check as:

- Passed.
- Failed.
- Blocked.
- Not run.

Include relevant error summaries and distinguish pre-existing failures from newly discovered issues whenever the available evidence allows.

## 8. Produce a Project Understanding Report

Once the investigation is complete, provide a concise but sufficiently detailed report with these sections:

### A. System Overview
Explain the system's purpose, primary users, main workflows, and major modules based on the existing documentation and implementation.

### B. Technology Stack
List the actual frontend, backend, database, libraries, development tools, testing tools, and deployment technologies.

### C. Architecture
Explain the main components, their responsibilities, how they communicate, and how data flows through the system.

### D. Project Instructions
Summarize the relevant rules from the existing skills, steering documents, and specifications.

Identify which instructions should be applied to different types of work.

### E. Implementation Status
Provide a module-by-module table containing:

| Module or Feature | Required Behavior | Current Implementation | Verification Status | Remaining Work |
|---|---|---|---|---|

Only include requirements supported by existing documentation or approved specifications.

### F. Documentation and Code Discrepancies
List confirmed conflicts, missing documentation, outdated instructions, and implementation gaps.

Explain their significance without making unauthorized changes.

### G. Verification Results
Report the checks actually executed, their results, and any blockers.

### H. Risks and Blockers
Identify the most important correctness, security, data integrity, maintainability, deployment, and testing concerns.

Distinguish confirmed defects from potential risks.

### I. Recommended Continuation Plan
Propose an ordered plan for resuming development.

Prioritize:
1. Critical defects and security problems.
2. Broken existing functionality.
3. Incomplete approved requirements.
4. Missing tests and verification.
5. Other approved improvements.

Respect existing task dependencies and specifications.

Do not add speculative features.

### J. Questions Requiring My Decision
List only questions that genuinely require my input, particularly unresolved business rules, contradictory specifications, and decisions that cannot be established from the available evidence.

Do not ask me questions that the existing documentation and code already answer.

## 9. Prepare for Continued Development

After producing the report:

1. Identify the most appropriate existing Kiro spec and task for continuing development.
2. Determine whether existing tasks accurately reflect the implementation.
3. Identify the next logical, approved task that can be undertaken safely.
4. Recommend the specific skill or skills to use for that task.
5. Identify any unresolved blockers or decisions that must be addressed first.

Do not automatically mark tasks as completed or rewrite the task plan based solely on assumptions.

Do not begin implementing the next feature during this onboarding stage.

If the current project status is sufficiently clear, recommend the exact next task and explain why it should be next.

If the existing specs are outdated or incomplete, propose the necessary updates and wait for my approval before making substantive specification changes.

## 10. Rules for All Future Development Sessions

Once this initial assessment is complete, follow these rules whenever I ask you to continue development:

- Read and follow applicable `.kiro/steering/` instructions.
- Use the relevant existing `.kiro/skills/` instructions.
- Consult the approved specifications before implementing features.
- Investigate the existing implementation before changing it.
- Follow test-driven development where appropriate.
- Reuse established patterns and components when suitable.
- Make focused, minimal changes that satisfy the approved requirements.
- Avoid unnecessary context consumption and redundant file reading.
- Verify implementation behavior rather than relying on code appearance.
- Run relevant tests and checks after making changes.
- Report what changed, which checks passed or failed, and any remaining limitations.
- Never claim a feature is complete without adequate supporting evidence.
- Never invent requirements or silently resolve important business-rule conflicts.

If my request conflicts with existing approved requirements or steering instructions, explain the conflict before proceeding.

## FINAL INSTRUCTION

Start with project discovery, not implementation.

Read the existing skills, steering instructions, specifications, and documentation. Inspect the actual source code and verify the current state as far as the available environment permits.

Then present the Project Understanding Report and recommend the next development task.

**Do not modify application code during this initial onboarding assessment. Do not start implementing features until I approve the continuation plan.**