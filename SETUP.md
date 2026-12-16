# AirLab agent kit: setup

These files give both Claude Code accounts the full project context. They live in the repo and are committed like any other file.

| File | What it is |
| --- | --- |
| CONTEXT.md | The complete idea: scope, physics, rules, AI tiers, tests, demo |
| AGENTS.md | How agents work: two parallel tracks, folders, contracts, skills, git rules |
| CLAUDE.md | Loads the two files above into Claude Code |
| PROMPTS.md | The prompts for Account A and Account B, day by day |
| docs/FINALE.md | Ideas parked for the finale |

## Steps

1. Clone the repo and open the airlab folder.
2. Unzip the kit into the repo root.
3. Commit and push: `git add . && git commit -m "Add project context for agents" && git push`
4. Your teammate pulls. Nothing to share by hand after this: plan.md, design.md and ai-results.md get committed in docs/ as the prompts create them.
5. Start Claude Code in the repo root with `claude`, type `/memory` once to confirm CLAUDE.md is loaded, then run prompt A0 from PROMPTS.md.
