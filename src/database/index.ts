import { DatabaseSync } from 'node:sqlite';
import path from 'path';

const db = new DatabaseSync(path.join(__dirname, '..', '..', 'rose.db'));

// Create guides table
db.exec(`
  CREATE TABLE IF NOT EXISTS guides (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    channelId TEXT NOT NULL UNIQUE,
    channelName TEXT NOT NULL,
    description TEXT NOT NULL
  )
`);

// Create auto-responders table
db.exec(`
  CREATE TABLE IF NOT EXISTS autoresponders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    trigger TEXT NOT NULL UNIQUE,
    response TEXT NOT NULL
  )
`);

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Guide {
  id: number;
  channelId: string;
  channelName: string;
  description: string;
}

export interface AutoResponder {
  id: number;
  trigger: string;
  response: string;
}

// ─── Guide queries ────────────────────────────────────────────────────────────

export function addGuide(channelId: string, channelName: string, description: string): void {
  db.prepare(`
    INSERT INTO guides (channelId, channelName, description)
    VALUES (?, ?, ?)
    ON CONFLICT(channelId) DO UPDATE
      SET channelName = excluded.channelName,
          description = excluded.description
  `).run(channelId, channelName, description);
}

export function removeGuide(channelId: string): boolean {
  const result = db.prepare('DELETE FROM guides WHERE channelId = ?').run(channelId);
  return (result.changes as number) > 0;
}

export function getAllGuides(): Guide[] {
  return db.prepare('SELECT * FROM guides').all() as unknown as Guide[];
}

// ─── Auto-responder queries ───────────────────────────────────────────────────

export function addAutoResponder(trigger: string, response: string): void {
  db.prepare(`
    INSERT INTO autoresponders (trigger, response)
    VALUES (?, ?)
    ON CONFLICT(trigger) DO UPDATE SET response = excluded.response
  `).run(trigger.toLowerCase(), response);
}

export function removeAutoResponder(trigger: string): boolean {
  const result = db
    .prepare('DELETE FROM autoresponders WHERE LOWER(trigger) = LOWER(?)')
    .run(trigger);
  return (result.changes as number) > 0;
}

export function getAllAutoResponders(): AutoResponder[] {
  return db.prepare('SELECT * FROM autoresponders').all() as unknown as AutoResponder[];
}

export function findAutoResponder(message: string): AutoResponder | undefined {
  const row = db
    .prepare('SELECT * FROM autoresponders WHERE LOWER(trigger) = LOWER(?)')
    .get(message.trim());
  return row as unknown as AutoResponder | undefined;
}
