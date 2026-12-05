import { FavoritesProvider } from '@/context/FavoritesContext';
import { LocalPostsProvider } from '@/context/LocalPostsContext';
import { initDatabase } from '@/database/postsDatabase';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { Suspense } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function RootLayout() {
  return (
    <Suspense fallback={<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator /></View>}>
      <SQLiteProvider databaseName="mini-store.db" onInit={initDatabase} useSuspense>
        <LocalPostsProvider>
          <FavoritesProvider>
            <Stack>
              <Stack.Screen name='(tabs)' options={{headerShown: false}}/>
              <Stack.Screen name='posts/[id]' options={{title: 'Подробности поста'}}/>
              <Stack.Screen name='add-post' options={{title: 'Добавление публикации'}}/>
            </Stack>
          </FavoritesProvider>
        </LocalPostsProvider>
      </SQLiteProvider>
    </Suspense>
  )
}
