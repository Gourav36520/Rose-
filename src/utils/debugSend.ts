/**
 * Debug instrumentation — logs PID, IDs, call site, and full stack trace
 * before every Discord API send. Remove this file and its imports once the
 * duplicate-reply root cause is confirmed.
 */

interface SendContext {
  label: string;          // human description: "AI reply", "autoresponder", etc.
  messageId?: string;
  channelId?: string;
  guildId?: string | null;
}

export function logSend(ctx: SendContext): void {
  const stack = new Error('SEND_TRACE').stack ?? '(no stack)';
  console.log(
    '\n┌─── DISCORD SEND ───────────────────────────────────────────\n' +
    `│ pid        : ${process.pid}\n` +
    `│ label      : ${ctx.label}\n` +
    `│ messageId  : ${ctx.messageId ?? 'n/a'}\n` +
    `│ channelId  : ${ctx.channelId ?? 'n/a'}\n` +
    `│ guildId    : ${ctx.guildId ?? 'n/a'}\n` +
    `│ stack      :\n${stack.split('\n').map(l => '│   ' + l).join('\n')}\n` +
    '└────────────────────────────────────────────────────────────\n'
  );
}
