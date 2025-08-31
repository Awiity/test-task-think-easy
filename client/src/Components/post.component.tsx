import React from 'react';
import { Calendar, User } from 'lucide-react';
import type { Post } from '../Misc/post.interfaces';
import { PostService } from '../Services/post.service';

interface PostProps {
    post: Post;
}

export const PostComponent: React.FC<PostProps> = ({
    post,
}) => {
    const formattedDate = PostService.formatDate(post.createdAt);

    return (
        <article
            className="bg-dark-400 border border-dark-400 rounded-lg p-6 hover:border-brown hover:shadow-lg"
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <h2 className="font-bold text-white mb-2 text-2xl">
                        {post.title}
                    </h2>

                    <div className="flex items-center space-x-4 text-sm text-gray-400">
                        <div className="flex items-center space-x-1">
                            <User className="h-4 w-4" />
                            <span>Author ID: <a className='hover:text-brown text-light-100' href={`/posts/${post.authorId}`}>{post.authorId}</a></span>
                        </div>

                        <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>{formattedDate}</span>
                        </div>

                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${post.published
                            ? 'bg-green-900 text-green-300'
                            : 'bg-yellow-900 text-yellow-300'
                            }`}>
                            {post.published ? 'Published' : 'Draft'}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mb-4">
                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap wrap-break-word">
                    {post.content}
                </p>
            </div>

            <div className="border-t border-dark-300 pt-4 mt-6">
                <div className="flex items-center justify-between">
                    <div className="text-xs text-gray-500">
                        Last updated: {PostService.formatDate(post.updatedAt)}
                    </div>


                </div>
            </div>
        </article>
    );
};
