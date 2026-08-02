/**
 * Register (or refresh) slash commands in your guild.
 * Run once: npm run deploy-commands
 */
import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import path from 'path';
import fs from 'fs';

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error('Missing DISCORD_TOKEN, CLIENT_ID, or GUILD_ID in .env');
}

async function deploy(): Promise<void> {
  const commandsPath = path.join(__dirname, '..', 'commands');
  const ext = __filename.endsWith('.ts') ? '.ts' : '.js';
  const files = fs.readdirSync(commandsPath).filter((f) => f.endsWith(ext));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const commandData: any[] = [];

  for (const file of files) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const command = require(path.join(commandsPath, file));
    if (command.data) {
      commandData.push(command.data.toJSON());
      console.log(`  Queued: /${command.data.name}`);
    }
  }

  const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN!);

  console.log(`\nDeploying ${commandData.length} slash command(s) to guild ${GUILD_ID}…`);

  await rest.put(Routes.applicationGuildCommands(CLIENT_ID!, GUILD_ID!), {
    body: commandData,
  });

  console.log('✅ Slash commands deployed successfully.');
}

deploy().catch(console.error);
