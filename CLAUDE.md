@AGENTS.md
@CONTEXT.md

# Planning files are local only

CLAUDE.md, AGENTS.md, CONTEXT.md, PROMPTS.md, SETUP.md, setup.sh, setup.ps1 and the notes/ folder (the kit files) sit in this repo's root on each developer's machine, but they are excluded from git through .git/info/exclude. They must never be committed or pushed.

- When AGENTS.md or a prompt says `docs/plan.md`, `docs/FINALE.md`, `docs/design.md` or `docs/ai-results.md`, use `notes/plan.md`, `notes/FINALE.md`, `notes/design.md` and `notes/ai-results.md` instead.
- "Commit the plan" means save it in notes/ only. The human shares notes with the teammate by hand.
- Never add these files to .gitignore (that would reveal them in the public repo), never `git add -f` them, and never run `git clean -x`.
- The repo's own `docs/` folder holds only screenshots, the architecture image and the demo GIF.
- Before every commit, run `git status` and make sure none of these files are staged.
