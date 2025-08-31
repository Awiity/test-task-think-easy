export interface CreatePostData {
    title: string;
    content: string;
}

export interface Post {
    id: string;
    createdAt: string;
    updatedAt: string;
    title: string;
    content: string;
    published: boolean;
    authorId: string;
}

export interface CreatePostResponse {
    title: string;
    content: string;
    published: boolean;
    author: Record<string, any>;
}

export interface PostsResponse extends Array<Post> { }

export interface PostResponse extends Post { }

export interface CreatePostFormData extends CreatePostData { }