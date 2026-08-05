import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  ChannelType,
} from 'discord.js';
import { addGuide } from '../database';
import { logSend } from '../utils/debugSend';

export const data = new SlashCommandBuilder()
  .setName('add-guide')
  .setDescription('Add or update a channel guide entry')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .addChannelOption((option) =>
    option
      .setName('channel')
      .setDescription('The channel to add a guide for')
      .addChannelTypes(ChannelType.GuildText)
      .setRequired(true)
  )
  .addStringOption((option) =>
    option
      .setName('description')
      .setDescription('What this channel is for')
      .setRequired(true)
      .setMaxLength(300)
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const channel = interaction.options.getChannel('channel', true);
  const description = interaction.options.getString('description', true);

  addGuide(channel.id, channel.name ?? channel.id, description);

  logSend({ label: '/add-guide reply', channelId: interaction.channelId, guildId: interaction.guildId });
  await interaction.reply({
    content: `✅ Guide added for <#${channel.id}> — "${description}"`,
    ephemeral: true,
  });
}
