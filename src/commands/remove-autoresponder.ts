import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
} from 'discord.js';
import { removeAutoResponder } from '../database';
import { logSend } from '../utils/debugSend';

export const data = new SlashCommandBuilder()
  .setName('remove-autoresponder')
  .setDescription('Remove an auto-responder trigger')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .addStringOption((option) =>
    option
      .setName('trigger')
      .setDescription('The trigger to remove (case-insensitive)')
      .setRequired(true)
      .setMaxLength(100)
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const trigger = interaction.options.getString('trigger', true).trim();
  const deleted = removeAutoResponder(trigger);

  if (deleted) {
    logSend({ label: '/remove-autoresponder reply (deleted)', channelId: interaction.channelId, guildId: interaction.guildId });
    await interaction.reply({
      content: `✅ Auto-responder for \`${trigger}\` has been removed.`,
      ephemeral: true,
    });
  } else {
    logSend({ label: '/remove-autoresponder reply (not found)', channelId: interaction.channelId, guildId: interaction.guildId });
    await interaction.reply({
      content: `⚠️ No auto-responder found for \`${trigger}\`.`,
      ephemeral: true,
    });
  }
}
