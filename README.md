# 🌹 Rose — Discord Server Bot

Rose is a lightweight TypeScript Discord bot for a single server. She provides AI-powered chat, a guided channel directory, and an auto-responder system — all backed by a built-in SQLite database (no native compilation required).

---

## Features

### 🤖 AI Chat
Mention Rose to chat with her. She strips the mention, searches the guide database first, and only calls OpenAI when no guide matches.

```
@Rose hello
@Rose where is the support channel?
@Rose tell me a joke
```

### 📍 Guide System
Map Discord channels to descriptions so Rose can direct members to the right place automatically.

| Command | Who can use | What it does |
|---|---|---|
| `/add-guide` | Manage Server | Add or update a channel guide |
| `/remove-guide` | Manage Server | Remove a channel guide |

When a member asks something like "where can I chat?" or "where is the media channel?", Rose replies:

```
📍 #general
<#1234567890>
The main chat channel for everyone.
```

### ⚡ Auto-Responder
Set exact trigger phrases Rose replies to instantly (case-insensitive).

| Command | Who can use | What it does |
|---|---|---|
| `/add-autoresponder` | Manage Server | Add or update a trigger → response pair |
| `/remove-autoresponder` | Manage Server | Remove a trigger |

**Example:**
- Trigger: `ip`
- Response: `play.legendempire.xyz`
- Any member types `ip` → Rose immediately replies `play.legendempire.xyz`

---

## Setup

### 1. Create a Discord Application

1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
2. **New Application** → **Bot** tab → enable **Message Content Intent** and **Server Members Intent**
3. Copy your **Bot Token** and **Application ID** (= CLIENT_ID)
4. Invite the bot to your server using OAuth2 → URL Generator:
   - Scopes: `bot`, `applications.commands`
   - Permissions: Send Messages, Read Message History, Use Application Commands

### 2. Install dependencies

```bash
cd artifacts/rose-bot
npm install
```

> Uses only pure-JavaScript packages — no native compilation or Python required.

### 3. Configure environment variables

```bash
cp .env.example .env
```

Fill in your `.env`:

```env
DISCORD_TOKEN=your_bot_token
CLIENT_ID=your_application_id
GUILD_ID=your_server_id
OPENAI_API_KEY=your_openai_key
```

### 4. Register slash commands (run once)

```bash
npm run deploy-commands
```

This registers `/add-guide`, `/remove-guide`, `/add-autoresponder`, and `/remove-autoresponder` in your guild. Re-run whenever you add or rename commands.

### 5. Start the bot

**Development (TypeScript, via ts-node):**
```bash
npm run dev
```

**Production (compiled JavaScript):**
```bash
npm run build
npm start
```

---

## Railway Deployment

1. Push the `artifacts/rose-bot` directory (or your repo) to GitHub.
2. Create a new Railway project → **Deploy from GitHub repo**.
3. Add environment variables in Railway's **Variables** tab:
   - `DISCORD_TOKEN`
   - `CLIENT_ID`
   - `GUILD_ID`
   - `OPENAI_API_KEY`
4. Railway auto-detects `railway.toml` and runs `npm install && npm run build` on deploy, then `npm start`.
5. Run slash command deployment **once** from your local machine or Railway's shell:
   ```bash
   npm run deploy-commands
   ```

> **Note:** Railway's filesystem is ephemeral — the SQLite database (`rose.db`) resets on each deploy. For persistent guides/auto-responders across deploys, add a Railway Volume or migrate to a hosted database.

---

## Project Structure

```
artifacts/rose-bot/
├── src/
│   ├── ai/
│   │   └── openai.ts            # OpenAI client and system prompt
│   ├── commands/
│   │   ├── add-guide.ts
│   │   ├── remove-guide.ts
│   │   ├── add-autoresponder.ts
│   │   └── remove-autoresponder.ts
│   ├── database/
│   │   └── index.ts             # node:sqlite setup and all queries
│   ├── events/
│   │   ├── ready.ts
│   │   ├── messageCreate.ts     # AI chat and auto-responder logic
│   │   └── interactionCreate.ts # Slash command dispatcher
│   ├── handlers/
│   │   ├── commandHandler.ts    # Dynamic command loader
│   │   ├── eventHandler.ts      # Dynamic event loader
│   │   └── deployCommands.ts    # One-time slash command registration
│   ├── types/
│   │   └── node-sqlite.d.ts     # TypeScript declarations for node:sqlite
│   ├── utils/
│   │   └── guideSearch.ts       # Keyword matching and reply formatting
│   └── index.ts                 # Entry point
├── .env.example
├── .gitignore
├── package.json
├── railway.toml
├── tsconfig.json
└── README.md
```

---

## Database

SQLite database (`rose.db`) is created automatically on first run. Uses Node.js 24's built-in `node:sqlite` — no native addon compilation needed.

| Table | Columns |
|---|---|
| `guides` | id, channelId, channelName, description |
| `autoresponders` | id, trigger, response |

---

## Required Bot Permissions

- Read Messages / View Channels
- Send Messages
- Read Message History
- Use Application Commands

**Privileged Gateway Intents (Discord Developer Portal → Bot):**
- ✅ Server Members Intent
- ✅ Message Content Intent
