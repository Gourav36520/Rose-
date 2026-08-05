import { Events, Interaction } from 'discord.js';
import { RoseClient } from '../handlers/commandHandler';
import { logSend } from '../utils/debugSend';

export const name = Events.InteractionCreate;
export const once = false;

export async function execute(interaction: Interaction): Promise<void> {
  if (!interaction.isChatInputCommand()) return;

  const client = interaction.client as RoseClient;
  const command = client.commands.get(interaction.commandName);

  if (!command) {
    console.error(`No command matching ${interaction.commandName} was found.`);
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Error executing /${interaction.commandName}:`, error);

    const msg = { content: '❌ There was an error while executing this command!', ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      logSend({ label: `interactionCreate followUp /${interaction.commandName}`, channelId: interaction.channelId ?? undefined, guildId: interaction.guildId });
      await interaction.followUp(msg);
    } else {
      logSend({ label: `interactionCreate error reply /${interaction.commandName}`, channelId: interaction.channelId ?? undefined, guildId: interaction.guildId });
      await interaction.reply(msg);
    }
  }
}
