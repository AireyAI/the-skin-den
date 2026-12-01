# Agent notes

## Cursor Cloud Agents (phone / cursor.com/agents)

- You are on a fresh GitHub clone: no `.env*` files, no Mac tools. Only dashboard secrets exist.
- Work on your own branch and open a PR with screenshots. Never push to `main`; Kyle merges.
- Deploys, database changes, payments, emails, notifications and paid generation need Kyle's explicit approval at action time. `.cursor/hooks/guard-releases.mjs` blocks or asks for these; do not work around it.
- Never print, copy or commit secrets.
