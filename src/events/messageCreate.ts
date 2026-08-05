import { Events, Message } from 'discord.js';
import { askAI } from '../ai/openai';
import { searchGuides, formatGuideReply } from '../utils/guideSearch';
import { findAutoResponder } from '../database';
import { logSend } from '../utils/debugSend';

export const name = Events.MessageCreate;
export const once = false;

export async function execute(message: Message): Promise<void> {
  // Ignore all bots
  if (message.author.bot) return;

  // ─── Auto-responder (exact match against the raw message) ─────────────────
  const autoResponse = findAutoResponder(message.content.trim());
  if (autoResponse) {
    logSend({ label: 'autoresponder reply', messageId: message.id, channelId: message.channelId, guildId: message.guildId });
    await message.reply(autoResponse.response);
    return;
  }

  // ─── AI chat (only when the bot is mentioned) ─────────────────────────────
  if (!message.mentions.users.has(message.client.user.id)) return;

  // Strip all mention(s) and trim whitespace
  const userText = message.content
    .replace(/<@!?\d+>/g, '')
    .trim();

  if ('sendTyping' in message.channel) await message.channel.sendTyping();

  // Search guides first before hitting the AI
  const guide = searchGuides(userText);
  if (guide) {
    logSend({ label: 'guide reply', messageId: message.id, channelId: message.channelId, guildId: message.guildId });
    await message.reply(formatGuideReply(guide));
    return;
  }

  // Fall back to AI.
  // The try block wraps ONLY askAI() so that a Discord send-error after the
  // first message was already delivered does not trigger a second reply.
  let aiResponse: string;
  try {
    aiResponse = await askAI(userText);
  } catch (error) {
    console.error('AI request failed:', error);
    logSend({ label: 'AI error reply', messageId: message.id, channelId: message.channelId, guildId: message.guildId });
    await message.reply('Sorry, I ran into an issue. Please try again!');
    return;
  }

  logSend({ label: 'AI reply', messageId: message.id, channelId: message.channelId, guildId: message.guildId });
  await message.reply(aiResponse);
}
