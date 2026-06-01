import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { initDb } from '../src/db/database';
import { useNotesStore } from '../src/store/useNotesStore';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold } from '@expo-google-fonts/outfit';
import * as SplashScreen from 'expo-splash-screen';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const loadNotes = useNotesStore(state => state.loadNotes);
  const isDarkMode = useNotesStore(state => state.isDarkMode);

  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
  });

  useEffect(() => {
    const setup = async () => {
      await initDb();
      await loadNotes();
      if (fontsLoaded) {
        await SplashScreen.hideAsync();
      }
    };
    setup();
  }, [loadNotes, fontsLoaded]);

  if (!fontsLoaded) {
    return null; // Return null to keep splash screen until fonts load
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: isDarkMode ? '#000000' : '#F5F5F7' }
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="note/[id]" />
      </Stack>
    </SafeAreaProvider>
  );
}
