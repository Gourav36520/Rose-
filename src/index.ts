import 'dotenv/config';
import { Client, GatewayIntentBits, Partials } from 'discord.js';
import { loadCommands, RoseClient } from './handlers/commandHandler';
import { loadEvents } from './handlers/eventHandler';

const { DISCORD_TOKEN } = process.env;

if (!DISCORD_TOKEN) {
  throw new Error('DISCORD_TOKEN is not set in your .env file.');
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
  partials: [Partials.Message, Partials.Channel],
}) as RoseClient;

async function main(): Promise<void> {
  console.log('🌹 Starting Rose…\n');

  console.log('Loading commands…');
  await loadCommands(client);

  console.log('\nLoading events…');
  await loadEvents(client);

  console.log('\nConnecting to Discord…');
  await client.login(DISCORD_TOKEN);
}

main().catch((error) => {
  console.error('Fatal error during startup:', error);
  process.exit(1);
});
