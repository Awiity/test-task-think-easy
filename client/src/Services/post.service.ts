import { AxiosError, type AxiosResponse } from 'axios';
import type { CreatePostData, CreatePostResponse, PostsResponse, PostResponse } from '../Misc/post.interfaces';
import apiClient from './apiClient';

export class PostService {
    static async createPost(postData: CreatePostData): Promise<AxiosResponse<CreatePostResponse>> {
        try {
            const response = await apiClient.post<CreatePostResponse>('/posts', {
                title: postData.title,
                content: postData.content
            });

            return response;
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                if (error.response) {
                    if (error.response.status === 401) {
                        console.error('Unauthorized.')
                    } else if (error.response.status === 404) {
                        console.error('No endpoint found', error.response.data)
                    } else {
                        console.error(error.toJSON());
                    }
                } else if (error.request) {
                    console.error('Request error.', error.request);
                }
            } else {
                console.error(error)
            }
            throw error;
        }
    }

    static async getAllPosts(): Promise<AxiosResponse<PostsResponse>> {
        try {
            const response = await apiClient.get<PostsResponse>('/posts?limit=20');

            return response;
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                if (error.response) {
                    if (error.response.status === 401) {
                        console.error('Unauthorized.')
                    } else if (error.response.status === 404) {
                        console.error('No endpoint found', error.response.data)
                    } else {
                        console.error(error.toJSON());
                    }

                } else if (error.request) {
                    console.error('Request error.', error.request);
                }
            } else {
                console.error(error)
            }
            throw error;

        }
    }

    static async getPostsByUserId(userId: string): Promise<AxiosResponse<PostsResponse>> {
        try {
            const response = await apiClient.get<PostsResponse>(`/posts/user/${userId}`);

            return response;
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                if (error.response) {
                    if (error.response.status === 401) {
                        console.error('Unauthorized.')
                    } else if (error.response.status === 404) {
                        console.error('No endpoint found', error.response.data)
                    } else {
                        console.error(error.toJSON());
                    }

                } else if (error.request) {
                    console.error('Request error.', error.request);
                }
            } else {
                console.error(error)
            }
            throw error;
        }
    }

    static async getPostById(postId: string): Promise<AxiosResponse<PostResponse>> {
        try {
            const response = await apiClient.get<PostResponse>(`/posts/${postId}`);

            return response;
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                if (error.response) {
                    if (error.response.status === 401) {
                        console.error('Unauthorized.')
                    } else if (error.response.status === 404) {
                        console.error('No endpoint found', error.response.data)
                    } else {
                        console.error(error.toJSON());
                    }

                } else if (error.request) {
                    console.error('Request error.', error.request);
                }
            } else {
                console.error(error)
            }
            throw error;
        }
    }

    static formatDate(dateString: string): string {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

        if (diffInHours < 1) {
            const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
            return diffInMinutes < 1 ? 'Just now' : `${diffInMinutes}m ago`;
        } else if (diffInHours < 24) {
            return `${diffInHours}h ago`;
        } else if (diffInHours < 24 * 7) {
            const diffInDays = Math.floor(diffInHours / 24);
            return `${diffInDays}d ago`;
        } else {
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        }
    }

    static truncateContent(content: string, maxLength: number = 150): string {
        if (content.length <= maxLength) {
            return content;
        }
        return content.substring(0, maxLength).trim() + '...';
    }
}