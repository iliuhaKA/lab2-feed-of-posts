import { PostCard } from "@/components/PostCard";
import { useFavorites } from "@/context/FavoritesContext";
import { Post } from "@/types/posts";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FavoritesScreen() {
  const { favorites, removeFavorite } = useFavorites();

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList<Post>
        data={favorites}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Избранное</Text>
            <Text style={styles.subtitle}>
              {favorites.length
                ? `${favorites.length} сохранённых публикаций`
                : 'Сохраняйте понравившиеся публикации'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <PostCard post={item} />
            <Pressable
              style={styles.removeButton}
              onPress={() => removeFavorite(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`Удалить публикацию ${item.title} из избранного`}
            >
              <Text style={styles.removeButtonText}>Удалить из избранного</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Избранного пока нет</Text>
            <Text style={styles.emptyText}>
              Откройте пост и нажмите «В избранное».
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3F6F1',
  },
  list: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  header: {
    paddingTop: 17,
    paddingBottom: 18,
  },
  title: {
    color: '#1E2E25',
    fontSize: 35,
    lineHeight: 41,
    fontWeight: '900',
  },
  subtitle: {
    marginTop: 5,
    color: '#738078',
    fontSize: 14,
  },
  item: {
    gap: 8,
  },
  removeButton: {
    alignItems: 'center',
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#DCE4D9',
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
  },
  removeButtonText: {
    color: '#A34F3D',
    fontSize: 12,
    fontWeight: '800',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 42,
  },
  emptyTitle: {
    color: '#29382F',
    fontSize: 18,
    fontWeight: '800',
  },
  emptyText: {
    marginTop: 6,
    color: '#7C887F',
    fontSize: 13,
  },
});