import { getAllGuides, type Guide } from '../database';

/**
 * Searches all guides using keyword matching against the user's message.
 * Returns the first guide whose channelName or description words appear in
 * the message, or undefined if no match is found.
 */
export function searchGuides(message: string): Guide | undefined {
  const guides = getAllGuides();
  const normalised = message.toLowerCase();

  for (const guide of guides) {
    const keywords = [
      ...guide.channelName.toLowerCase().split(/[\s-_]+/),
      ...guide.description.toLowerCase().split(/\s+/),
    ].filter((w) => w.length > 2);

    if (keywords.some((kw) => normalised.includes(kw))) {
      return guide;
    }
  }

  return undefined;
}

/** Formats a matched guide into a Discord reply. */
export function formatGuideReply(guide: Guide): string {
  return `📍 **${guide.channelName}**\n<#${guide.channelId}>\n${guide.description}`;
}
