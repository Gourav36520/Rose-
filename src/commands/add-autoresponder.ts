import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
} from 'discord.js';
import { addAutoResponder } from '../database';
import { logSend } from '../utils/debugSend';

export const data = new SlashCommandBuilder()
  .setName('add-autoresponder')
  .setDescription('Add or update an auto-responder trigger')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .addStringOption((option) =>
    option
      .setName('trigger')
      .setDescription('Exact message that triggers the auto-response (case-insensitive)')
      .setRequired(true)
      .setMaxLength(100)
  )
  .addStringOption((option) =>
    option
      .setName('response')
      .setDescription('The response the bot will send')
      .setRequired(true)
      .setMaxLength(2000)
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const trigger = interaction.options.getString('trigger', true).trim();
  const response = interaction.options.getString('response', true).trim();

  addAutoResponder(trigger, response);

  logSend({ label: '/add-autoresponder reply', channelId: interaction.channelId, guildId: interaction.guildId });
  await interaction.reply({
    content: `✅ Auto-responder set: \`${trigger}\` → "${response}"`,
    ephemeral: true,
  });
}
