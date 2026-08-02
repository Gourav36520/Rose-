import { Client, Collection, ChatInputCommandInteraction, SlashCommandBuilder } from 'discord.js';
import path from 'path';
import fs from 'fs';

export interface Command {
  data: SlashCommandBuilder;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

export interface RoseClient extends Client {
  commands: Collection<string, Command>;
}

export async function loadCommands(client: RoseClient): Promise<void> {
  client.commands = new Collection();

  const commandsPath = path.join(__dirname, '..', 'commands');
  const ext = __filename.endsWith('.ts') ? '.ts' : '.js';
  const files = fs.readdirSync(commandsPath).filter((f) => f.endsWith(ext));

  for (const file of files) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const command: Command = require(path.join(commandsPath, file));

    if (!command.data || !command.execute) {
      console.warn(`  Skipping ${file} — missing data or execute export.`);
      continue;
    }

    client.commands.set(command.data.name, command);
    console.log(`  Loaded command: /${command.data.name}`);
  }
}
