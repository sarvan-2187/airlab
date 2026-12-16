# AirLab agent kit: setup

These files give both Claude Code accounts the full project context. They stay on your laptops only and never go into the public repo.

## What's in the kit

| File | What it is |
| --- | --- |
| CONTEXT.md | The complete idea: scope, physics, rules, AI tiers, tests, demo |
| AGENTS.md | How agents work: two parallel tracks, folders, contracts, skills, git rules |
| CLAUDE.md | Loads the two files above and keeps everything local |
| PROMPTS.md | The prompts for Account A and Account B, day by day |
| notes/FINALE.md | Ideas parked for the finale |
| setup.sh / setup.ps1 | Hides all kit files from git on this laptop |

## Steps (each teammate, once)

1. Clone the repo:
   ```
   git clone https://github.com/sarvan-2187/airlab.git
   cd airlab
   ```
2. Unzip the kit and copy everything inside it into the `airlab` folder (the repo root).
3. Run the setup script from the repo root:
   - Windows PowerShell: `powershell -ExecutionPolicy Bypass -File .\setup.ps1`
   - macOS, Linux or Git Bash: `bash setup.sh`
4. Check that `git status` lists none of the kit files.
5. Start Claude Code in the repo root with `claude`, then type `/memory` once to confirm CLAUDE.md is loaded.

## Sharing notes

Account A's planning prompt writes `notes/plan.md`. Send it to your teammate before they start, and again whenever it changes. Do the same for `notes/design.md` and `notes/ai-results.md`.

## Don't

- Don't put the kit file names in `.gitignore`; that would show them in the public repo. The setup script uses `.git/info/exclude`, which is never pushed.
- Don't run `git clean -fdx`; it deletes excluded files.
- Don't `git add -f` any kit file.
