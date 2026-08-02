/**
 * Type declarations for the built-in Node.js sqlite module (node:sqlite).
 * Available in Node.js 22.5+ (experimental) and Node.js 24+.
 */
declare module 'node:sqlite' {
  interface StatementResultingChanges {
    changes: number;
    lastInsertRowid: number | bigint;
  }

  interface DatabaseSyncOptions {
    open?: boolean;
    readOnly?: boolean;
    allowExtension?: boolean;
    enableForeignKeyConstraints?: boolean;
    timeout?: number;
  }

  class StatementSync {
    readonly expandedSQL: string;
    readonly sourceSQL: string;
    all(...params: unknown[]): Record<string, unknown>[];
    get(...params: unknown[]): Record<string, unknown> | undefined;
    run(...params: unknown[]): StatementResultingChanges;
    iterate(...params: unknown[]): IterableIterator<Record<string, unknown>>;
    setReadBigInts(enabled: boolean): void;
  }

  class DatabaseSync {
    constructor(path: string, options?: DatabaseSyncOptions);
    close(): void;
    exec(sql: string): void;
    open(): void;
    prepare(sql: string): StatementSync;
  }
}
