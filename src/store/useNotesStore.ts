import { create } from 'zustand';
import { Note } from '../models/Note';
import { getDb } from '../db/database';
import uuid from 'react-native-uuid';

interface NotesState {
  notes: Note[];
  isDarkMode: boolean;
  searchQuery: string;
  isLoading: boolean;
  toggleTheme: () => void;
  setSearchQuery: (query: string) => void;
  loadNotes: () => Promise<void>;
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateNote: (id: string, note: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  isDarkMode: false, // Default to Classy White mode
  searchQuery: '',
  isLoading: true,

  toggleTheme: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
  setSearchQuery: (query) => set({ searchQuery: query }),

  loadNotes: async () => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      const allRows = await db.getAllAsync<any>('SELECT * FROM notes ORDER BY isPinned DESC, updatedAt DESC');
      // sqlite returns isPinned as number (0 or 1), map it back to boolean
      const formattedNotes: Note[] = allRows.map((row) => ({
        id: row.id,
        title: row.title,
        content: row.content,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        isPinned: Boolean(row.isPinned),
        category: row.category,
        color: row.color,
      }));
      set({ notes: formattedNotes, isLoading: false });
    } catch (e) {
      console.error('Error loading notes:', e);
      set({ isLoading: false });
    }
  },

  addNote: async (noteData) => {
    try {
      const db = await getDb();
      const now = new Date().toISOString();
      const newNote: Note = {
        ...noteData,
        id: uuid.v4() as string,
        createdAt: now,
        updatedAt: now,
        isPinned: noteData.isPinned ?? false,
      };

      await db.runAsync(
        `INSERT INTO notes (id, title, content, createdAt, updatedAt, isPinned, category, color) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [newNote.id, newNote.title, newNote.content, newNote.createdAt, newNote.updatedAt, newNote.isPinned ? 1 : 0, newNote.category || null, newNote.color || null]
      );
      
      get().loadNotes();
    } catch (e) {
      console.error('Error adding note:', e);
    }
  },

  updateNote: async (id, noteData) => {
    try {
      const db = await getDb();
      const now = new Date().toISOString();
      const currentNote = get().notes.find(n => n.id === id);
      if (!currentNote) return;

      const updated = { ...currentNote, ...noteData, updatedAt: now };

      await db.runAsync(
        `UPDATE notes SET title = ?, content = ?, updatedAt = ?, isPinned = ?, category = ?, color = ? WHERE id = ?`,
        [updated.title, updated.content, updated.updatedAt, updated.isPinned ? 1 : 0, updated.category || null, updated.color || null, id]
      );
      
      get().loadNotes();
    } catch (e) {
      console.error('Error updating note:', e);
    }
  },

  deleteNote: async (id) => {
    try {
      const db = await getDb();
      await db.runAsync('DELETE FROM notes WHERE id = ?', [id]);
      get().loadNotes();
    } catch (e) {
      console.error('Error deleting note:', e);
    }
  },

  togglePin: async (id) => {
    try {
      const currentNote = get().notes.find(n => n.id === id);
      if (!currentNote) return;
      await get().updateNote(id, { isPinned: !currentNote.isPinned });
    } catch (e) {
      console.error('Error toggling pin:', e);
    }
  }
}));
