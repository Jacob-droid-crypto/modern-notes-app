export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string; // ISO string representation
  updatedAt: string; // ISO string representation
  isPinned: boolean;
  category?: string;
  color?: string; // Optional hex color for the note
}
