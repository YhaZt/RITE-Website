# RITE AgentMail inbox

AgentMail gives the RITE agent its own email address. It creates (or reuses) an
inbox, sends mail from it, and answers replies. Replies arrive through an
AgentMail webhook whose Svix signature is verified before the agent acts.

Kept separate from `frontend/` and `backend/` because the AgentMail SDK is a
Node library and the API key must never reach the browser bundle.

## Setup

```bash
cd agentmail
npm ci
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
```

In `agentmail/.env`:

| Variable | Where it comes from |
| --- | --- |
| `AGENTMAIL_API_KEY` | [console.agentmail.to](https://console.agentmail.to) → API keys |
| `AGENTMAIL_WEBHOOK_SECRET` | The `whsec_...` secret of the webhook you create for this endpoint |

Optional: `AGENTMAIL_INBOX_USERNAME` (default `rite-agent`), `AGENTMAIL_INBOX_ID`
to pin an existing inbox, `AGENTMAIL_WEBHOOK_PORT` (default `8787`).

`.env` is gitignored. Keep the real values there, not in code.

## Send a message

```bash
npm run send -- --to someone@example.com --subject "RITE inquiry" --text "Hello from the RITE agent"
```

The first run creates the `rite-agent@agentmail.to` inbox and prints it; later
runs reuse it.

## Answer replies

```bash
npm run webhook
```

The server listens on `POST http://127.0.0.1:8787/webhooks/agentmail`. Point an
AgentMail webhook at its public URL (ngrok or the deployed host), subscribe it to
`message.received`, and copy that webhook's signing secret into
`AGENTMAIL_WEBHOOK_SECRET`. Each verified incoming message is answered through
`inboxes.messages.reply` and labelled `replied` so the agent does not answer it
twice.

Unsigned or tampered deliveries are rejected with `400`; duplicates are ignored
by `event_id`.

## Files

| File | Purpose |
| --- | --- |
| `src/agent.js` | Client, inbox resolution, CLI argument parsing |
| `src/send.js` | Sends a message from the RITE agent inbox |
| `src/webhook.js` | Verifies AgentMail webhook signatures and replies |