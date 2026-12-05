export type Post = {
    id: number;
    title: string;
    body: string;
    tags: string[];
    reactions: {
        likes: number;
        dislikes: number;
    };
    views: number;
    userId: number;
    imageUri?: string | null;
    source?: 'local';
};

export type PostsResponse = {
    posts: Post[];
    total: number;
    skip: number;
    limit: number;
}