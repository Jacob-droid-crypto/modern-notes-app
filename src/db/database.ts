import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

// Fallback SQLite simulator for web browsers when OPFS is locked (e.g. multi-tabs or hot reloads)
class LocalStorageSqliteSimulator {
  private getNotes(): any[] {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const data = window.localStorage.getItem('__sqlite_notes_fallback');
        return data ? JSON.parse(data) : [];
      }
    } catch (e) {
      console.error('Failed to read fallback storage:', e);
    }
    return [];
  }

  private saveNotes(notes: any[]) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('__sqlite_notes_fallback', JSON.stringify(notes));
      }
    } catch (e) {
      console.error('Failed to save fallback storage:', e);
    }
  }

  async execAsync(sql: string): Promise<void> {
    return; // No-op for CREATE TABLE
  }

  async getAllAsync<T>(sql: string): Promise<T[]> {
    const notes = this.getNotes();
    // Emulate "ORDER BY isPinned DESC, updatedAt DESC"
    const sorted = [...notes].sort((a, b) => {
      const pinA = a.isPinned ? 1 : 0;
      const pinB = b.isPinned ? 1 : 0;
      if (pinA !== pinB) {
        return pinB - pinA;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
    return sorted as T[];
  }

  async runAsync(sql: string, params: any[] = []): Promise<any> {
    const notes = this.getNotes();

    if (sql.includes('INSERT INTO notes')) {
      const [id, title, content, createdAt, updatedAt, isPinned, category, color] = params;
      const newNote = { id, title, content, createdAt, updatedAt, isPinned: Boolean(isPinned), category, color };
      notes.push(newNote);
      this.saveNotes(notes);
    } else if (sql.includes('UPDATE notes SET')) {
      const [title, content, updatedAt, isPinned, category, color, id] = params;
      const index = notes.findIndex(n => n.id === id);
      if (index !== -1) {
        notes[index] = { ...notes[index], title, content, updatedAt, isPinned: Boolean(isPinned), category, color };
        this.saveNotes(notes);
      }
    } else if (sql.includes('DELETE FROM notes WHERE id = ?')) {
      const [id] = params;
      const filtered = notes.filter(n => n.id !== id);
      this.saveNotes(filtered);
    }
    return { changes: 1, lastInsertRowId: 1 };
  }
}

// Cache database connection globally to prevent multiple connection locks during hot-reloading on the Web (OPFS limitations)
const globalWithDb = globalThis as typeof globalThis & {
  __dbInstance?: any;
};

export const getDb = async () => {
  if (!globalWithDb.__dbInstance) {
    try {
      globalWithDb.__dbInstance = await SQLite.openDatabaseAsync('notes.db');
    } catch (error) {
      if (Platform.OS === 'web') {
        console.warn('SQLite OPFS access failed. Falling back to robust LocalStorage database simulator.', error);
        globalWithDb.__dbInstance = new LocalStorageSqliteSimulator();
      } else {
        throw error; // Re-throw if on native iOS/Android since SQLite should be fully functional there
      }
    }
  }
  return globalWithDb.__dbInstance;
};

export const initDb = async () => {
  const db = await getDb();
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      isPinned INTEGER NOT NULL DEFAULT 0,
      category TEXT,
      color TEXT
    );
  `);
};
