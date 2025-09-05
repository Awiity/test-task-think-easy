import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { PostComponent } from './post.component';
import { PostService } from '../Services/post.service';
import type { Post } from '../Misc/post.interfaces';
import { RefreshCw, Search, FileText } from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AxiosError } from 'axios';

export const UserPostListComponent: React.FC = () => {
    const { userId } = useParams<{ userId: string }>();
    const [allPosts, setAllPosts] = useState<Post[]>([]);
    const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState<string>('');

    useEffect(() => {
        if (userId) {
            fetchPosts(userId);
        }
    }, [userId]);

    useEffect(() => {
        const results = allPosts.filter(post =>
            post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.content.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setFilteredPosts(results);
    }, [searchQuery, allPosts]);

    const fetchPosts = async (id: string) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await PostService.getPostsByUserId(id);
            setAllPosts(response.data.reverse());
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                if (error.response) {
                    if (error.response.status === 401) {
                        setError("Unauthorized. Please login.");
                        toast.error("Unauthorized. Please login.");
                    } else if (error.response.status === 404) {
                        setError('Resource hasn\'t been found. 404')
                        console.log(error.message);
                    } else {
                        setError('Error has occured');
                        console.log(error.response.status + error.message);
                    }
                } else if (error.request) {
                    console.log(error.request)
                } else {
                    console.log('Error', error.toJSON);
                }
                console.log(error.config);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleRefresh = () => {
        if (userId) {
            fetchPosts(userId);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brown"></div>
            </div>
        );
    }

    return (
        <div className="bg-dark-300 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-white">
                        User's Posts
                    </h1>
                    <button
                        onClick={handleRefresh}
                        className="p-2 rounded-full text-white bg-dark-400 hover:bg-brown/80"
                    >
                        <RefreshCw className="w-5 h-5" />
                    </button>
                </div>
                <h3 className='text-muted text-white mb-5'>ID: <span className='font-medium'>{userId}</span></h3>


                <div className="relative mb-6">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-500" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search posts..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="block w-full pl-10 pr-3 py-3 border border-dark-400 rounded-lg bg-dark-300 text-light-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brown focus:border-transparent"
                    />
                </div>

                {error && (
                    <div className="mb-6 bg-red-900/20 border border-red-500 rounded-lg p-4">
                        <p className="text-red-400">{error}</p>
                    </div>
                )}

                <div className="space-y-6">
                    {filteredPosts.length === 0 && allPosts.length > 0 && searchQuery !== '' ? (
                        <div className="text-center py-12 text-gray-400">
                            No posts match your search query.
                        </div>
                    ) : filteredPosts.length === 0 && allPosts.length === 0 ? (
                        <div className="text-center py-12">
                            <FileText className="h-16 w-16 text-gray-500 mx-auto mb-4" />
                            <h3 className="text-gray-400">No posts found for this user.</h3>
                        </div>
                    ) : (
                        filteredPosts.map((post) => (
                            <PostComponent
                                key={post.id}
                                post={post}
                            />
                        ))
                    )}
                </div>
            </div>
            <ToastContainer />
        </div>
    );
};
