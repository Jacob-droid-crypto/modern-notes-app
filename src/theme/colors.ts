export const colors = {
  light: {
    background: '#F5F5F7', // Classy off-white
    card: '#FFFFFF',
    text: '#1C1C1E', // Very dark gray
    textSecondary: '#8E8E93',
    primary: '#007AFF', // Clean blue
    primaryLight: '#E5F1FF',
    danger: '#FF3B30',
    border: '#E5E5EA',
    shadow: '#000000',
  },
  dark: {
    background: '#000000', // True black
    card: '#1C1C1E',
    text: '#F2F2F7',
    textSecondary: '#8E8E93',
    primary: '#0A84FF',
    primaryLight: '#0A84FF20',
    danger: '#FF453A',
    border: '#38383A',
    shadow: '#000000',
  }
};

// Soft, classy tints for note cards
export const noteTints = [
  '#FFFFFF', // default white
  '#FDF2F8', // soft pink
  '#F0FDF4', // soft mint
  '#EFF6FF', // soft blue
  '#FFFBEB', // soft yellow
  '#F5F3FF', // soft lavender
];

export const darkNoteTints = [
  '#1C1C1E', // default dark card
  '#2A1820', // dark tinted pink
  '#182A1D', // dark tinted mint
  '#18222A', // dark tinted blue
  '#2A2618', // dark tinted yellow
  '#20182A', // dark tinted lavender
];

export const getNoteColor = (id: string, isDark: boolean) => {
  // Simple hash to consistently pick a color based on the UUID
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const tints = isDark ? darkNoteTints : noteTints;
  return tints[hash % tints.length];
};
