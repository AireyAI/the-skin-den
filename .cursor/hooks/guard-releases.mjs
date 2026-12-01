#!/usr/bin/env node
// Cursor beforeShellExecution hook: keeps releases behind Kyle's approval.
// Runs locally and in Cloud Agents. Reads {"command": "..."} on stdin, prints a permission decision.
// Cloud Agents treat "ask" as allow (tested 1 Dec 2026), so in the cloud every "ask" becomes "deny".
import { existsSync } from 'node:fs';

const IN_CLOUD = process.platform === 'linux' && existsSync('/opt/cursor');

const DENY_RULES = [
  { pattern: /\bgit\s+push\b.*\b(main|master)\b/, reason: 'pushing to main' },
  { pattern: /\bgit\s+push\b.*(\s--force\b|\s-f\b|\s--mirror\b|\s--delete\b)/, reason: 'force, mirror or delete push' },
];

const ASK_RULES = [
  { pattern: /\bwrangler\b.*\b(deploy|publish|secret|versions\s+upload)\b/, reason: 'Cloudflare deploy or secret change' },
  { pattern: /\bwrangler\b.*\b(d1|r2|kv)\b.*--remote\b/, reason: 'Cloudflare production data change' },
  { pattern: /\bsupabase\b.*\b(db\s+push|db\s+reset|migration\s+repair|functions\s+deploy|secrets\s+set)\b/, reason: 'Supabase production change' },
  { pattern: /\beas\b.*\b(build|submit|update)\b/, reason: 'EAS build, submit or live update' },
  { pattern: /\bnpm\s+run\s+(ship:|db:push|build:ios:cloud|education:upload-r2|notif:|macro:alerts|member:alerts)/, reason: 'release, data or member-notification script' },
  { pattern: /\bgh\s+(pr\s+merge|release|secret|repo\s+edit|workflow\s+run)\b/, reason: 'GitHub merge, release or settings change' },
  { pattern: /\bvercel\b.*(--prod\b|\bpromote\b|\benv\s+(add|rm)\b)/, reason: 'Vercel production deploy or env change' },
  { pattern: /\brailway\s+(up|redeploy|variables\s+--set|run)\b/, reason: 'Railway deploy or variable change' },
  { pattern: /\bnpm\s+run\s+(deploy|release|publish)\b/, reason: 'deploy or release script' },
];

function decide(command) {
  const deny = DENY_RULES.find((rule) => rule.pattern.test(command));
  if (deny) {
    return {
      permission: 'deny',
      user_message: `Blocked (${deny.reason}). Work on a branch and open a PR; Kyle merges.`,
      agent_message: `Blocked by .cursor/hooks/guard-releases.mjs: ${deny.reason}. Push your own branch and open a PR instead. Do not retry or work around this.`,
    };
  }
  const ask = ASK_RULES.find((rule) => rule.pattern.test(command));
  if (ask && IN_CLOUD) {
    return {
      permission: 'deny',
      user_message: `Blocked in the cloud: ${ask.reason}. Kyle runs this from the Mac.`,
      agent_message: `Blocked by .cursor/hooks/guard-releases.mjs: ${ask.reason} is not allowed from Cloud Agents. Stop and tell Kyle exactly what you would run and why.`,
    };
  }
  if (ask) {
    return {
      permission: 'ask',
      user_message: `Needs Kyle's approval: ${ask.reason}.`,
      agent_message: `This command needs Kyle's explicit approval (${ask.reason}). If it is not approved, stop and report what you would run and why.`,
    };
  }
  return { permission: 'allow' };
}

let input = '';
process.stdin.on('data', (chunk) => { input += chunk; });
process.stdin.on('end', () => {
  const { command = '' } = JSON.parse(input || '{}');
  process.stdout.write(JSON.stringify(decide(command)));
});
