// Send a message from the RITE agent inbox.
// Usage: npm run send -- --to someone@example.com [--subject "..." --text "..."]
import { createAgentMailClient, parseArgs, resolveInbox } from './agent.js';

const DEFAULT_SUBJECT = 'Message from the RITE agent';
const DEFAULT_TEXT = [
  'Hello,',
  '',
  'This is the RITE agent inbox of Mindoro State University - Research, Innovation, Technology & Extension.',
  'Reply to this email and the agent will answer.',
].join('\n');

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const to = args.to;
  if (!to) {
    throw new Error('Pass a recipient: npm run send -- --to someone@example.com');
  }

  const client = createAgentMailClient();
  const inbox = await resolveInbox(client);
  const sent = await client.inboxes.messages.send(inbox.inboxId, {
    to,
    subject: args.subject || DEFAULT_SUBJECT,
    text: args.text || DEFAULT_TEXT,
  });

  console.log(`Sent from ${inbox.email} to ${to}`);
  console.log(`message_id: ${sent.messageId}`);
  console.log(`thread_id: ${sent.threadId}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
