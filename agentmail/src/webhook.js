// Receive AgentMail replies and answer them.
// AgentMail POSTs signed events here; the Svix signature is checked against
// AGENTMAIL_WEBHOOK_SECRET before anything is trusted.
// Usage: npm run webhook
import http from 'node:http';
import { Webhook } from 'svix';
import { createAgentMailClient, requireEnv } from './agent.js';

const PORT = Number(process.env.AGENTMAIL_WEBHOOK_PORT || 8787);
const ROUTE = '/webhooks/agentmail';
// AgentMail retries deliveries, so remember event ids we already handled.
const handled = new Set();

/** Plain-text acknowledgement sent back to whoever wrote to the agent. */
function acknowledgement(message) {
  const subject = (message.subject || '(no subject)').trim();
  return [
    'Hello,',
    '',
    `Thank you for your message to the RITE agent inbox ("${subject}").`,
    'It reached the Research, Innovation, Technology & Extension (RITE) office of',
    'Mindoro State University and our team will follow up with you directly.',
    '',
    'For urgent concerns, please use the contact form on the RITE website.',
    '',
    'RITE Agent (automated reply)',
  ].join('\n');
}

/**
 * Reply to a received message and label it handled.
 * @param {import('agentmail').AgentMailClient} client
 * @param {Record<string, any>} message raw webhook message (snake_case)
 */
async function answerReply(client, message) {
  await client.inboxes.messages.reply(message.inbox_id, message.message_id, {
    text: acknowledgement(message),
  });
  await client.inboxes.messages.update(message.inbox_id, message.message_id, {
    addLabels: ['replied'],
    removeLabels: ['unreplied'],
  });
  console.log(`Replied to ${(message.from_ || []).join(', ') || 'unknown sender'}`);
}

const client = createAgentMailClient();
const verifier = new Webhook(requireEnv('AGENTMAIL_WEBHOOK_SECRET'));

const server = http.createServer((req, res) => {
  if (req.method !== 'POST' || req.url !== ROUTE) {
    res.writeHead(404).end();
    return;
  }

  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    // Verification needs the exact bytes AgentMail signed.
    const payload = Buffer.concat(chunks);
    let event;
    try {
      verifier.verify(payload, req.headers);
      event = JSON.parse(payload.toString('utf8'));
    } catch (error) {
      console.error('Webhook rejected:', error instanceof Error ? error.message : error);
      res.writeHead(400).end();
      return;
    }

    // Answer now, work later: AgentMail expects a 2xx within 15 seconds.
    res.writeHead(204).end();

    if (event.event_type !== 'message.received') return;
    if (handled.has(event.event_id)) return;
    handled.add(event.event_id);
    if (handled.size > 500) {
      handled.delete(handled.values().next().value);
    }

    const message = event.message || {};
    if ((message.labels || []).includes('replied')) return;

    answerReply(client, message).catch((error) => {
      console.error('Could not reply:', error instanceof Error ? error.message : error);
    });
  });
});

server.listen(PORT, () => {
  console.log(`AgentMail webhook listening on http://127.0.0.1:${PORT}${ROUTE}`);
  console.log('Point the AgentMail webhook at the public URL of this route.');
});