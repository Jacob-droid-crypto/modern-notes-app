import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { useNotesStore } from '../src/store/useNotesStore';
import { colors, getNoteColor } from '../src/theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Search, Pin, Moon, Sun } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Note } from '../src/models/Note';
import { BlurView } from 'expo-blur';
import ScalePress from '../src/components/ScalePress';

export default function Home() {
  const notes = useNotesStore(state => state.notes);
  const isDarkMode = useNotesStore(state => state.isDarkMode);
  const searchQuery = useNotesStore(state => state.searchQuery);
  const setSearchQuery = useNotesStore(state => state.setSearchQuery);
  const toggleTheme = useNotesStore(state => state.toggleTheme);
  const togglePin = useNotesStore(state => state.togglePin);
  
  const theme = isDarkMode ? colors.dark : colors.light;
  const router = useRouter();

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    n.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const leftColumn: Note[] = [];
  const rightColumn: Note[] = [];
  filteredNotes.forEach((note, index) => {
    if (index % 2 === 0) leftColumn.push(note);
    else rightColumn.push(note);
  });

  const renderNoteCard = (item: Note) => {
    const cardTint = getNoteColor(item.id, isDarkMode);

    return (
      <ScalePress 
        key={item.id}
        onPress={() => router.push(`/note/${item.id}`)}
        style={[styles.noteCard, { backgroundColor: cardTint, borderColor: theme.border, shadowColor: theme.shadow }]}
      >
        <View style={styles.noteHeader}>
          <Text style={[styles.noteTitle, { color: theme.text }]} numberOfLines={2}>{item.title}</Text>
          <TouchableOpacity onPress={() => togglePin(item.id)} style={styles.pinButton}>
            <Pin color={item.isPinned ? theme.primary : theme.textSecondary} size={18} fill={item.isPinned ? theme.primary : 'transparent'} />
          </TouchableOpacity>
        </View>
        <Text style={[styles.noteContent, { color: theme.textSecondary }]} numberOfLines={5}>{item.content}</Text>
        <Text style={[styles.noteDate, { color: theme.textSecondary }]}>
          {new Date(item.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        </Text>
      </ScalePress>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>My Notes</Text>
        <ScalePress onPress={toggleTheme} style={[styles.iconButton, { backgroundColor: theme.card }]}>
          {isDarkMode ? <Sun color={theme.text} size={22} /> : <Moon color={theme.text} size={22} />}
        </ScalePress>
      </View>
      
      <BlurView intensity={isDarkMode ? 30 : 60} tint={isDarkMode ? 'dark' : 'light'} style={styles.searchWrapper}>
        <View style={[styles.searchContainer, { backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.shadow }]}>
          <Search color={theme.textSecondary} size={20} />
          <TextInput 
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search your thoughts..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </BlurView>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.masonryContainer}>
          <View style={styles.column}>
            {leftColumn.map(renderNoteCard)}
          </View>
          <View style={styles.column}>
            {rightColumn.map(renderNoteCard)}
          </View>
        </View>
      </ScrollView>

      <ScalePress 
        onPress={() => router.push('/note/new')}
        style={[styles.fab, { backgroundColor: theme.primary, shadowColor: theme.primary }]}
      >
        <Plus color="#FFF" size={32} />
      </ScalePress>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 20,
  },
  title: {
    fontSize: 40,
    fontFamily: 'Outfit_700Bold',
    letterSpacing: -1,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  searchWrapper: {
    marginHorizontal: 24,
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    fontFamily: 'Outfit_500Medium',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  masonryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  column: {
    flex: 1,
    paddingHorizontal: 4,
  },
  noteCard: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    elevation: 3,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  noteTitle: {
    fontSize: 20,
    fontFamily: 'Outfit_600SemiBold',
    flex: 1,
    marginRight: 8,
    lineHeight: 26,
  },
  pinButton: {
    padding: 4,
  },
  noteContent: {
    fontSize: 15,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 22,
    marginBottom: 16,
  },
  noteDate: {
    fontSize: 12,
    fontFamily: 'Outfit_500Medium',
    opacity: 0.6,
  },
  fab: {
    position: 'absolute',
    bottom: 40,
    right: 30,
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  }
});
