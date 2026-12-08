# Extractors documentation release audit

Audited on December 8, 2026 against the local dealpage implementation and repository specs. This is a source audit, not verification of hosted rollout or database schema. No database changes were made.

## Sources and documentation decisions

| Source in dealpage | Verified behavior / decision |
| --- | --- |
| `lib/deals/extraction/target.ts`, `components/settings/extractor-editor.tsx` | Text, number, boolean, select, score; up to 20 fields; one/many findings; published ontology required unless all fields are scores. |
| `components/settings/extractor-schedule.tsx`, `lib/analysis-settings.ts` | Event-based schedules and eligibility conditions. Summary required on import and every stage change. No claim of clock-based extractor scheduling. |
| `components/ontology/managed-ontology-notice.tsx` | Built-in models, strategies, and fields are managed; triggers and conditions configurable. |
| `lib/deals/extraction/execution-profile.ts`, `docs/extractor-execution-and-credits.md` | Fast Automatic 0.5; General Automatic 1, Deep 6; Frontier Automatic 4, Deep 10; four built-ins 1 each. Public docs use typical standard pricing and the in-product quote rather than a new contractual rate card. |
| `lib/billing/extractor-runs.ts`, `docs/extractor-execution-and-credits.md` | Per-extractor accounting, all fields included, failed runs refunded, successful empty findings charged, free previews, possible one-credit missing Summary prerequisite. Legacy billing remains until workspace migration. |
| `docs/legacy-extractor-migration.md`, `components/settings/legacy-extractor-migration.tsx` | Reviewed conversion, primary classification selection, score-only exception, refusal of incompatible group settings. Public docs do not promise universal historical-data preservation. |
| `components/ontology/ontology-pages.tsx`, `lib/deals/extraction/ontology.ts` | Shared published values, aliases, tags, multiple extractor reuse, suggestions and review. Docs guide configuration with Hindsight support. |
| `docs/dashboard-pages.md`, `components/dashboard/dashboard-library.tsx` | Custom dashboards, four defaults, AI/manual editing, filters, drilldowns, HTML snapshots, legacy route. No automatic refresh schedules or arbitrary formulas promised. |
| `components/pages/pages-library.tsx` | Artifacts name; mixed HTML/dashboard library; HTML download only for HTML outputs. Existing `/pages` routes retained. |
| `app/(settings)/settings/usage/page.tsx` | Active balance and pre-migration notice. Code says January 31, 2027 for standard migration, separately coordinated custom agreements. Public docs use user-approved end-of-January 2027 wording. |

## Release review gaps

- User messaging says built-ins can be disabled. Implementation explicitly keeps Summary import and stage-change triggers required. Public docs call out this exception; align release messaging or product behavior before launch.
- User messaging calls for admin consumption breakdown by extractor. Per-extractor accounting exists, but the audited Usage screen does not implement that breakdown. Docs describe it as part of the rollout and direct customers to support for a usage review; a specific self-serve breakdown screen was not invented.
- Credit conversion requires a separately coordinated rollout; implementation docs explicitly state that the Usage notice does not perform the conversion. Do not treat configuration migration as billing migration.
- No removal date for the legacy Win-Loss Dashboard was established. Deprecation is supplied release direction; the code verifies continued legacy-route access, not a shutdown schedule.
- No dollar prices, overage rates, rollover policy, identical-workload-cost guarantee, or blanket historical-data guarantee are announced.

## Existing work preserved

Before this task, `release-notes/pages.mdx` and `release-notes/release-notes.mdx` had uncommitted image additions, alongside untracked Pages launch images and internal launch files. Those additions remain intact. The November preview entry is historical; the new naming is documented separately.

## Validation results

- `mintlify validate`: passed, including OpenAPI generation. The initial sandbox attempt could not write Mintlify's external preview cache; the authorized rerun passed.
- `mintlify broken-links --check-anchors --check-snippets`: passed with no broken links. This checks repository routes, assets, anchors, and snippets; external site reachability was not checked.
- `git diff --check`: passed.
- Navigation references resolve, all legacy analysis routes remain present and absent from primary navigation, and original Pages launch image additions remain intact.
- Repaired 18 pre-existing broken references across nine files: corrected stale route targets and removed five image tags pointing to unavailable screenshots.
- No application code, hosted schema, or hosted rollout state changed. No commit or push performed.
