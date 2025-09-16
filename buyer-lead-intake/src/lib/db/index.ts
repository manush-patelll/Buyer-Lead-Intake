import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema';

const sqlite = new Database('./sqlite.db');
export const db = drizzle(sqlite, { schema });

// Ensure WAL mode for better concurrent access
sqlite.exec('PRAGMA journal_mode = WAL;');
sqlite.exec('PRAGMA synchronous = NORMAL;');
sqlite.exec('PRAGMA cache_size = 1000000;');
sqlite.exec('PRAGMA foreign_keys = ON;');
sqlite.exec('PRAGMA temp_store = memory;');