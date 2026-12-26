<!-- SPECKIT START -->
For additional context about technologies to be used, project structure,
shell commands, and other important information, read the current plan
<!-- SPECKIT END -->

# The Skin Den Claude Code guide

Use `.specify/memory/constitution.md` for current client/design rules. `docs/PROJECT_CONTEXT.md` is a dated handoff: verify details in current source before relying on it. This folder is the canonical Skin Den website and its tenant-specific `platform-api`; do not share its API, data, or credentials with Kettle Kulture. The website uses the existing static HTML/CSS/JS and Tailwind build; preserve its components, warm cream/taupe/charcoal palette, real client-approved media and white-label identity. Keep content and prices sourced from current approved files. Small edits do not need a new Spec-Kit cycle; use a current spec/plan when one exists for larger work. Keep `.env`, local credentials, account data and ignored provisioning files private. Preserve booking/payment providers; never enable payments or alter live accounts without approval. No deploy or DNS changes without approval.

Local preview: run `node preview-safe.mjs` at http://127.0.0.1:4318. It serves tracked public HTML/assets plus generated dist/styles.css, denies private directories and binds only to loopback. New public files must be deliberately included before they appear. Do not use the old serve.mjs.

For websites, backend features and staff dashboards apply `.claude/reference/product-delivery.md` proportionally. Use automatic designer routing on this Mac; report missing designer/skills in hosted environments instead of silently substituting.

For substantial design use the research handoff in `.claude/reference/design-search.md`: parent → design-researcher (Sonnet/medium) → parent → designer (Opus/xhigh). Use Haiku for bounded official-document fact extraction. Reuse existing research on small changes.

## Explicit planning requests
Whenever Kyle explicitly asks to plan, map out an approach or revise a plan, delegate to `opus-planner` (Opus 5.6, xhigh). Preserve its model and effort. Internal checklists and quoted uses of “plan” do not trigger delegation. For an explicit visual plan, the planner owns the plan and `designer` owns visual execution. Reuse completed research and plans. Sonnet owns integration and authorized follow-through. A plan-only request ends with the plan. Report an unavailable specialist instead of silently substituting. Existing publishing, spending and production approval rules apply.

## Delegation context
Before delegating, include the current request, all relevant earlier decisions/corrections, constraints, rejected approaches, project path, current files or excerpts, completed research, existing work and the required result. Preserve exact requirements and distinguish facts from assumptions. Ask the specialist to identify missing context. If it cannot read a required file, Sonnet gathers the permitted excerpt and resumes it. Follow-ups for the same task reuse its agent ID with updated context. Carry user-requested skipped checks into the handoff and report them accurately.
For difficult architecture/backend decisions, auth/payments/data-model risks or two unsuccessful attempts, use the global `opus-advisor` at Opus 5.6/xhigh. Haiku/low handles useful bounded searches, official-document extraction and noisy checks. Simple deterministic checks stay with the parent. Sonnet keeps Kyle's selected medium/high effort. Follow the global model-routing reference on this Mac.

For applicable substantial work on this Mac, follow `~/.claude/reference/repository-tools.md`. It connects scoped public-site SEO, Interface Design, VoltAgent inspiration, fresh EGM proposal review and OpenUI implementation knowledge. Existing project instructions and authorisation govern the scope. The parent retains the selected Sonnet medium/high effort and the shared two-helper limit.
