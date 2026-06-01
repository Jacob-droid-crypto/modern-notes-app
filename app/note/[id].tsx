import { View, TextInput, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useNotesStore } from '../../src/store/useNotesStore';
import { colors } from '../../src/theme/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Trash2, Check } from 'lucide-react-native';
import { useState } from 'react';
import ScalePress from '../../src/components/ScalePress';

export default function NoteScreen() {
  const { id } = useLocalSearchParams();
  const isNewNote = id === 'new';
  const router = useRouter();
  
  const notes = useNotesStore(state => state.notes);
  const addNote = useNotesStore(state => state.addNote);
  const updateNote = useNotesStore(state => state.updateNote);
  const deleteNote = useNotesStore(state => state.deleteNote);
  const isDarkMode = useNotesStore(state => state.isDarkMode);
  
  const theme = isDarkMode ? colors.dark : colors.light;

  const [prevId, setPrevId] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const note = notes.find(n => n.id === id);

  if (id !== prevId && (isNewNote || note)) {
    setPrevId(id);
    setTitle(note?.title ?? '');
    setContent(note?.content ?? '');
  }

  const handleSave = async () => {
    if (!title.trim() && !content.trim()) {
      router.back();
      return;
    }

    if (isNewNote) {
      await addNote({ title, content, isPinned: false });
    } else {
      await updateNote(id as string, { title, content });
    }
    router.back();
  };

  const handleDelete = async () => {
    if (!isNewNote) {
      await deleteNote(id as string);
    }
    router.back();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <ScalePress onPress={handleSave} style={[styles.iconButton, { backgroundColor: theme.card }]}>
            <ArrowLeft color={theme.text} size={22} />
          </ScalePress>
          
          <View style={styles.actions}>
            {!isNewNote && (
              <ScalePress onPress={handleDelete} style={[styles.iconButton, { backgroundColor: theme.card }]}>
                <Trash2 color={theme.danger} size={22} />
              </ScalePress>
            )}
            <ScalePress onPress={handleSave} style={[styles.iconButton, { backgroundColor: theme.primary, marginLeft: 12 }]}>
              <Check color="#FFF" size={22} />
            </ScalePress>
          </View>
        </View>

        <ScrollView 
          style={styles.scrollContainer}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            style={[styles.titleInput, { color: theme.text }]}
            placeholder="Title"
            placeholderTextColor={theme.textSecondary}
            value={title}
            onChangeText={setTitle}
            multiline
            scrollEnabled={false}
          />
          <TextInput
            style={[styles.contentInput, { color: theme.text }]}
            placeholder="Type something beautiful..."
            placeholderTextColor={theme.textSecondary}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 20,
  },
  actions: {
    flexDirection: 'row',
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
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  titleInput: {
    fontSize: 40,
    fontFamily: 'Outfit_700Bold',
    lineHeight: 48,
    marginBottom: 20,
    letterSpacing: -1,
  },
  contentInput: {
    flex: 1,
    fontSize: 18,
    fontFamily: 'Outfit_400Regular',
    lineHeight: 28,
    minHeight: 300,
  }
});
