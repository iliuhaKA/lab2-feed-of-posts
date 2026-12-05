import {
  deleteLocalPost as deleteLocalPostRow,
  getLocalPosts,
  insertLocalPost,
} from '@/database/postsDatabase';
import { Post } from '@/types/posts';
import { Directory, File, Paths } from 'expo-file-system';
import { useSQLiteContext } from 'expo-sqlite';
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';

type LocalPostsContextValue = {
  posts: Post[];
  loading: boolean;
  error: string | null;
  addPost: (post: Post, selectedImageUri: string | null) => Promise<void>;
  deletePost: (postId: number) => Promise<void>;
};

const LocalPostsContext = createContext<LocalPostsContextValue | null>(null);

const getPostImagesDirectory = () => new Directory(Paths.document, 'posts');

function deleteStoredImage(imageUri: string) {
  const directory = getPostImagesDirectory();
  const directoryUri = directory.uri.endsWith('/')
    ? directory.uri
    : `${directory.uri}/`;

  if (!imageUri.startsWith(directoryUri)) {
    return;
  }

  const file = new File(imageUri);
  if (file.exists) {
    file.delete();
  }
}

async function copyImageToDocuments(sourceUri: string): Promise<string> {
  if (Platform.OS === 'web') {
    throw new Error('Сохранение изображений доступно в мобильном приложении.');
  }

  const directory = getPostImagesDirectory();
  directory.create({ idempotent: true, intermediates: true });

  const source = new File(sourceUri);
  if (!source.exists) {
    throw new Error('Выбранный файл изображения больше недоступен.');
  }

  const extension = /^\.[a-z0-9]{1,8}$/i.test(source.extension)
    ? source.extension
    : '.jpg';
  const destination = new File(
    directory,
    `post_${Date.now()}_${Math.random().toString(36).slice(2, 8)}${extension}`,
  );

  await source.copy(destination);
  if (!destination.exists) {
    throw new Error('Не удалось сохранить изображение в хранилище приложения.');
  }

  return destination.uri;
}

export function LocalPostsProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reloadPosts = useCallback(async () => {
    try {
      const localPosts = await getLocalPosts(db);
      setPosts(localPosts);
      setError(null);
    } catch (cause) {
      const message = 'Не удалось загрузить локальные публикации.';
      setError(message);
      console.error(message, cause);
      throw cause;
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    let isCurrent = true;

    async function loadPosts() {
      try {
        const localPosts = await getLocalPosts(db);
        if (isCurrent) {
          setPosts(localPosts);
          setError(null);
        }
      } catch (cause) {
        const message = 'Не удалось загрузить локальные публикации.';
        console.error(message, cause);
        if (isCurrent) {
          setError(message);
        }
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    }

    void loadPosts();

    return () => {
      isCurrent = false;
    };
  }, [db]);

  const addPost = useCallback(
    async (post: Post, selectedImageUri: string | null) => {
      setError(null);
      let permanentImageUri: string | null = null;

      try {
        if (selectedImageUri) {
          permanentImageUri = await copyImageToDocuments(selectedImageUri);
        }

        try {
          await insertLocalPost(db, post, permanentImageUri);
        } catch (cause) {
          if (permanentImageUri) {
            deleteStoredImage(permanentImageUri);
          }
          throw cause;
        }

        await reloadPosts();
      } catch (cause) {
        const message = 'Не удалось сохранить публикацию.';
        setError(message);
        console.error(message, cause);
        throw cause;
      }
    },
    [db, reloadPosts],
  );

  const deletePost = useCallback(
    async (postId: number) => {
      setError(null);

      try {
        const imageUri = await deleteLocalPostRow(db, postId);
        let fileError: unknown;

        if (imageUri) {
          try {
            deleteStoredImage(imageUri);
          } catch (cause) {
            fileError = cause;
          }
        }

        await reloadPosts();

        if (fileError) {
          throw fileError;
        }
      } catch (cause) {
        const message = 'Не удалось полностью удалить локальную публикацию.';
        setError(message);
        console.error(message, cause);
      }
    },
    [db, reloadPosts],
  );

  const value = useMemo(
    () => ({ posts, loading, error, addPost, deletePost }),
    [posts, loading, error, addPost, deletePost],
  );

  return (
    <LocalPostsContext.Provider value={value}>
      {children}
    </LocalPostsContext.Provider>
  );
}

export function useLocalPosts() {
  const context = useContext(LocalPostsContext);

  if (!context) {
    throw new Error('useLocalPosts must be used within LocalPostsProvider');
  }

  return context;
}
