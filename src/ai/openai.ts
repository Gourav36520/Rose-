import OpenAI from 'openai';

const PRIMARY_MODEL = 'openai/gpt-oss-120b';
const FALLBACK_MODEL = 'llama-3.3-70b-versatile';

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

const SYSTEM_PROMPT = `You are Rose, a friendly and helpful Discord server guide bot.
Your primary role is to help members navigate the server and answer their questions.
You keep responses concise and conversational — appropriate for a Discord chat.
You answer general questions naturally even when they are not server-related.
Never break character. Be warm, approachable, and helpful. Avoid long walls of text.`;

const FALLBACK_MESSAGE =
  'Sorry, the AI service is temporarily busy. Please try again in a minute.';

async function callModel(model: string, text: string): Promise<string | null> {
  console.log(`[AI] Using model: ${model}`);
  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: text },
    ],
    max_tokens: 512,
  });

  const reply = response.choices[0]?.message?.content?.trim();
  if (reply) {
    console.log(`[AI] ✅ Success | model: ${model} | tokens: ${response.usage?.total_tokens ?? 'n/a'}`);
    return reply;
  }

  console.warn(`[AI] ⚠️  Empty response from ${model}`);
  return null;
}

export async function askAI(userMessage: string): Promise<string> {
  const text = userMessage || 'hello';
  console.log(`[AI] Request: "${text}"`);

  // Try primary model
  try {
    const reply = await callModel(PRIMARY_MODEL, text);
    if (reply) return reply;
  } catch (error: unknown) {
    const err = error as { status?: number; message?: string };
    const status = err?.status ?? 0;
    const isRetryable = status === 404 || status === 429 || status === 500 ||
                        status === 502 || status === 503 || status === 504;

    console.error(
      `[AI] ❌ ${PRIMARY_MODEL} failed | HTTP: ${status || 'n/a'} | Error: ${err?.message ?? String(error)} | ` +
      `Retry: ${isRetryable ? 'YES → falling back to ' + FALLBACK_MODEL : 'NO'}`
    );

    if (!isRetryable) {
      console.error(`[AI] Non-retryable error — aborting`);
      return FALLBACK_MESSAGE;
    }
  }

  // Fall back to secondary model
  try {
    const reply = await callModel(FALLBACK_MODEL, text);
    if (reply) return reply;
  } catch (error: unknown) {
    const err = error as { status?: number; message?: string };
    console.error(
      `[AI] ❌ ${FALLBACK_MODEL} also failed | HTTP: ${err?.status ?? 'n/a'} | Error: ${err?.message ?? String(error)}`
    );
  }

  console.error(`[AI] Both models exhausted — returning fallback message`);
  return FALLBACK_MESSAGE;
}
