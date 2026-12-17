// Shared AgentMail wiring for the RITE agent inbox.
import { AgentMailClient } from 'agentmail';

const DEFAULT_USERNAME = 'rite-agent';

/**
 * Read an environment variable, failing with a message that says how to fix it.
 * @param {string} name
 * @returns {string}
 */
export function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `${name} is not set. Copy agentmail/.env.example to agentmail/.env and fill it in.`,
    );
  }
  return value;
}

/**
 * Build the AgentMail client from AGENTMAIL_API_KEY.
 * @returns {AgentMailClient}
 */
export function createAgentMailClient() {
  return new AgentMailClient({ apiKey: requireEnv('AGENTMAIL_API_KEY') });
}

/**
 * The RITE agent inbox: reused when it already exists, created on first use.
 * Set AGENTMAIL_INBOX_ID to pin an existing inbox instead.
 * @param {AgentMailClient} client
 */
export async function resolveInbox(client) {
  const pinned = process.env.AGENTMAIL_INBOX_ID?.trim();
  if (pinned) {
    return client.inboxes.get(pinned);
  }

  const username = process.env.AGENTMAIL_INBOX_USERNAME?.trim() || DEFAULT_USERNAME;
  const list = await client.inboxes.list({ limit: 100 });
  const existing = list.inboxes.find((inbox) => inbox.email.startsWith(`${username}@`));
  if (existing) {
    return client.inboxes.get(existing.inboxId);
  }

  // clientId makes a retried create safe instead of making a second inbox.
  return client.inboxes.create({
    username,
    displayName: 'RITE Agent',
    clientId: `${username}-inbox-v1`,
  });
}

/**
 * Parse `--flag value` pairs from the command line.
 * @param {string[]} argv
 * @returns {Record<string, string>}
 */
export function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) {
      args[token.slice(2)] = 'true';
    } else {
      args[token.slice(2)] = value;
      i += 1;
    }
  }
  return args;
}
