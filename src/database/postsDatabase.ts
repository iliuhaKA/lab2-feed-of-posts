import { Post } from '@/types/posts';
import { SQLiteDatabase } from 'expo-sqlite';

export type LocalPostRow = {
  id: number;
  title: string;
  body: string;
  tags: string;
  created_at: number;
};

export async function initDatabase(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS local_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      tags TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `);
}

export async function getLocalPosts(db: SQLiteDatabase): Promise<Post[]> {
  const rows = await db.getAllAsync<LocalPostRow>(
    'SELECT id, title, body, tags, created_at FROM local_posts ORDER BY created_at DESC'
  );

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    tags: row.tags ? row.tags.split(',').filter(Boolean) : [],
    reactions: { likes: 0, dislikes: 0 },
    views: 0,
    userId: 1,
  }));
}

export async function insertLocalPost(db: SQLiteDatabase, post: Post) {
  await db.runAsync(
    'INSERT INTO local_posts (title, body, tags, created_at) VALUES (?, ?, ?, ?)',
    post.title,
    post.body,
    post.tags.join(','),
    Date.now()
  );
}

export async function deleteLocalPost(db: SQLiteDatabase, postId: number) {
  await db.runAsync(
    'DELETE FROM local_posts WHERE id = ?',
    postId
  );
}
