import 'dotenv/config';
import { Client, GatewayIntentBits, Partials } from 'discord.js';
import { loadCommands, RoseClient } from './handlers/commandHandler';
import { loadEvents } from './handlers/eventHandler';

const { DISCORD_TOKEN } = process.env;

if (!DISCORD_TOKEN) {
  throw new Error('DISCORD_TOKEN is not set in your environment.');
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

  // Graceful shutdown — disconnect from Discord the moment the process is told
  // to stop. Without this, Railway's rolling deployments leave two WebSocket
  // sessions open simultaneously (old + new instance), causing every message
  // to receive two replies. Calling client.destroy() closes the gateway
  // connection immediately, ending the overlap window before the new instance
  // takes over.
  const shutdown = (signal: string) => {
    console.log(`\n${signal} received — shutting down gracefully…`);
    client.destroy();
    process.exit(0);
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
}

main().catch((error) => {
  console.error('Fatal error during startup:', error);
  process.exit(1);
});
