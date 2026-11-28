import { FavoritesProvider } from '@/context/FavoritesContext';
import { initDatabase } from '@/database/postsDatabase';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="mini-store.db" onInit={initDatabase}>
      <FavoritesProvider>
        <Stack>
          <Stack.Screen name='(tabs)' options={{headerShown: false}}/>
          <Stack.Screen name='posts/[id]' options={{title: 'Подробности поста'}}/>
          <Stack.Screen name='add-post' options={{title: 'Добавление публикации'}}/>
        </Stack>
      </FavoritesProvider>
    </SQLiteProvider>
  )
}
