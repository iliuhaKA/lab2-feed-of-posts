import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

type Props = {
  uri: string | null | undefined;
};

export function PostImage({ uri }: Props) {
  const [failedUri, setFailedUri] = useState<string | null>(null);

  if (!uri || failedUri === uri) {
    return (
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>Изображение не добавлено</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={styles.image}
      resizeMode="cover"
      onError={() => setFailedUri(uri)}
      accessibilityLabel="Изображение публикации"
    />
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: 190,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#E8EFE3',
  },
  placeholder: {
    width: '100%',
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#F0F3EE',
  },
  placeholderText: {
    color: '#7C887F',
    fontSize: 12,
  },
});
