import OpenAI from 'openai';

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `You are Rose, a friendly and helpful Discord server guide bot.
Your primary role is to help members navigate the server and answer their questions.
You keep responses concise and conversational — appropriate for a Discord chat.
You answer general questions naturally even when they are not server-related.
Never break character. Be warm, approachable, and helpful. Avoid long walls of text.`;

export async function askAI(userMessage: string): Promise<string> {
  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userMessage },
    ],
    max_tokens: 512,
  });

  return (
    response.choices[0]?.message?.content?.trim() ??
    'Sorry, I could not generate a response right now.'
  );
}
