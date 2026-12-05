import { Post } from "@/types/posts";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type Props = {
  onSubmit: (post: Post, imageUri: string | null) => void | Promise<void>;
  onCancel: () => void;
};

export function NewPostForm({ onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ title?: string; body?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function pickImage() {
    try {
      let permission = await ImagePicker.getMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      }
      if (!permission.granted) {
        Alert.alert('Доступ запрещён', 'Разрешите доступ к медиатеке, чтобы выбрать фото.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
        setFormError(null);
      }
    } catch (cause) {
      console.error('Image library picker failed', cause);
      setFormError('Не удалось открыть галерею. Попробуйте ещё раз.');
    }
  }

  async function takePhoto() {
    try {
      let permission = await ImagePicker.getCameraPermissionsAsync();
      if (!permission.granted) {
        permission = await ImagePicker.requestCameraPermissionsAsync();
      }
      if (!permission.granted) {
        Alert.alert('Доступ запрещён', 'Разрешите доступ к камере, чтобы сделать фото.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
        setFormError(null);
      }
    } catch (cause) {
      console.error('Camera picker failed', cause);
      setFormError('Не удалось открыть камеру. Попробуйте ещё раз.');
    }
  }

  async function handleSubmit() {
    if (saving) return;
    const newErrors: { title?: string; body?: string } = {};
    if (!title.trim()) newErrors.title = 'Заголовок обязателен';
    if (!body.trim()) newErrors.body = 'Текст обязателен';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    const tagsArray = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const newPost: Post = {
      id: 1,
      title: title || "Без названия",
      body: body || "",
      tags: tagsArray,
      reactions: { likes: 0, dislikes: 0 },
      views: 0,
      userId: 1,
    };

    setSaving(true);
    setFormError(null);
    try {
      await onSubmit(newPost, imageUri);
      setTitle("");
      setBody("");
      setTags("");
      setImageUri(null);
    } catch (cause) {
      console.error('Local post save failed', cause);
      setFormError('Не удалось сохранить публикацию. Проверьте хранилище и попробуйте снова.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.form}>
      <Text style={styles.sectionLabel}>Изображение</Text>
      <View style={styles.imageActions}>
        <Pressable style={[styles.button, styles.imageButton]} onPress={() => void pickImage()}>
          <Text style={styles.imageButtonText}>Выбрать из галереи</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.imageButton]} onPress={() => void takePhoto()}>
          <Text style={styles.imageButtonText}>Сделать фото</Text>
        </Pressable>
      </View>
      {imageUri ? <Image source={{ uri: imageUri }} style={styles.preview} /> : null}
      <TextInput
        placeholder="Заголовок"
        value={title}
        onChangeText={(t) => { setTitle(t); if (errors.title) setErrors(e => ({ ...e, title: undefined })); }}
        style={[styles.input, errors.title && styles.inputError]}
      />
      {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : null}
      <TextInput
        placeholder="Текст поста"
        value={body}
        onChangeText={(t) => { setBody(t); if (errors.body) setErrors(e => ({ ...e, body: undefined })); }}
        style={[styles.input, styles.textarea, errors.body && styles.inputError]}
        multiline
        numberOfLines={4}
      />
      {errors.body ? <Text style={styles.errorText}>{errors.body}</Text> : null}
      <TextInput
        placeholder="Теги (через запятую)"
        value={tags}
        onChangeText={setTags}
        style={styles.input}
      />

      {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
      <View style={styles.actions}>
        <Pressable style={[styles.button, styles.cancel]} onPress={onCancel} disabled={saving}>
          <Text style={styles.cancelText}>Отмена</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.submit]} onPress={() => void handleSubmit()} disabled={saving}>
          <Text style={styles.submitText}>{saving ? 'Сохраняем…' : 'Опубликовать'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7ECE4',
  },
  input: {
    height: 44,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E6EDE2',
    borderRadius: 8,
    backgroundColor: '#FAFBF9',
    marginBottom: 10,
  },
  sectionLabel: {
    marginBottom: 8,
    color: '#405247',
    fontSize: 13,
    fontWeight: '700',
  },
  imageActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  imageButton: {
    backgroundColor: '#E8EFE3',
  },
  imageButtonText: {
    color: '#405247',
    fontSize: 12,
    fontWeight: '700',
  },
  preview: {
    width: '100%',
    height: 190,
    marginBottom: 12,
    borderRadius: 10,
    backgroundColor: '#E8EFE3',
  },
  textarea: {
    paddingTop: 14,
    height: 96,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#D66B51',
  },
  errorText: {
    color: '#D66B51',
    fontSize: 12,
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  submit: {
    backgroundColor: '#26382D',
  },
  cancel: {
    backgroundColor: '#F0F3EE',
  },
  submitText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  cancelText: {
    color: '#55685A',
    fontWeight: '700',
  },
});
