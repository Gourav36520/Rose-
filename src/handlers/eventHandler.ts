import { Client } from 'discord.js';
import path from 'path';
import fs from 'fs';

interface EventModule {
  name: string;
  once?: boolean;
  execute: (...args: unknown[]) => Promise<void> | void;
}

export async function loadEvents(client: Client): Promise<void> {
  const eventsPath = path.join(__dirname, '..', 'events');
  const ext = __filename.endsWith('.ts') ? '.ts' : '.js';
  const files = fs.readdirSync(eventsPath).filter((f) => f.endsWith(ext));

  for (const file of files) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const event: EventModule = require(path.join(eventsPath, file));

    if (!event.name || !event.execute) {
      console.warn(`  Skipping ${file} — missing name or execute export.`);
      continue;
    }

    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args));
    } else {
      client.on(event.name, (...args) => event.execute(...args));
    }

    console.log(`  Loaded event: ${event.name}`);
  }
}
