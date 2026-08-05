import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  ChannelType,
} from 'discord.js';
import { removeGuide } from '../database';
import { logSend } from '../utils/debugSend';

export const data = new SlashCommandBuilder()
  .setName('remove-guide')
  .setDescription('Remove a channel guide entry')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .addChannelOption((option) =>
    option
      .setName('channel')
      .setDescription('The channel whose guide you want to remove')
      .addChannelTypes(ChannelType.GuildText)
      .setRequired(true)
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const channel = interaction.options.getChannel('channel', true);
  const deleted = removeGuide(channel.id);

  if (deleted) {
    logSend({ label: '/remove-guide reply (deleted)', channelId: interaction.channelId, guildId: interaction.guildId });
    await interaction.reply({
      content: `✅ Guide for <#${channel.id}> has been removed.`,
      ephemeral: true,
    });
  } else {
    logSend({ label: '/remove-guide reply (not found)', channelId: interaction.channelId, guildId: interaction.guildId });
    await interaction.reply({
      content: `⚠️ No guide found for <#${channel.id}>.`,
      ephemeral: true,
    });
  }
}
