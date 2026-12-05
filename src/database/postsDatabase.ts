import { Post } from '@/types/posts';
import { SQLiteDatabase } from 'expo-sqlite';

export type LocalPostRow = {
  id: number;
  title: string;
  body: string;
  tags: string;
  created_at: number;
  image_uri: string | null;
};

export async function initDatabase(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS local_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      tags TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      image_uri TEXT
    );
  `);

  const columns = await db.getAllAsync<{ name: string }>(
    'PRAGMA table_info(local_posts)'
  );
  if (!columns.some((column) => column.name === 'image_uri')) {
    await db.execAsync('ALTER TABLE local_posts ADD COLUMN image_uri TEXT');
  }
  await db.execAsync('PRAGMA user_version = 2');
}

export async function getLocalPosts(db: SQLiteDatabase): Promise<Post[]> {
  const rows = await db.getAllAsync<LocalPostRow>(
    'SELECT id, title, body, tags, created_at, image_uri FROM local_posts ORDER BY created_at DESC'
  );

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    tags: row.tags ? row.tags.split(',').filter(Boolean) : [],
    reactions: { likes: 0, dislikes: 0 },
    views: 0,
    userId: 1,
    imageUri: row.image_uri,
    source: 'local',
  }));
}

export async function insertLocalPost(
  db: SQLiteDatabase,
  post: Post,
  imageUri: string | null,
) {
  await db.runAsync(
    'INSERT INTO local_posts (title, body, tags, image_uri, created_at) VALUES (?, ?, ?, ?, ?)',
    post.title,
    post.body,
    post.tags.join(','),
    imageUri,
    Date.now()
  );
}

export async function deleteLocalPost(
  db: SQLiteDatabase,
  postId: number,
): Promise<string | null> {
  const row = await db.getFirstAsync<{ image_uri: string | null }>(
    'SELECT image_uri FROM local_posts WHERE id = ?',
    postId
  );
  await db.runAsync(
    'DELETE FROM local_posts WHERE id = ?',
    postId
  );
  return row?.image_uri ?? null;
}
