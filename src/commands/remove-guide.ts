import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  ChannelType,
} from 'discord.js';
import { removeGuide } from '../database';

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
    await interaction.reply({
      content: `✅ Guide for <#${channel.id}> has been removed.`,
      ephemeral: true,
    });
  } else {
    await interaction.reply({
      content: `⚠️ No guide found for <#${channel.id}>.`,
      ephemeral: true,
    });
  }
}
