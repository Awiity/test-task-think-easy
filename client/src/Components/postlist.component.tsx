import React, { useState, useEffect } from 'react';
import { Plus, X, FileText, Type, ChevronDown, ChevronUp, RefreshCw, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { PostComponent } from './post.component';
import { PostService } from '../Services/post.service';
import type { Post, CreatePostFormData } from '../Misc/post.interfaces';
import { ToastContainer, toast } from 'react-toastify';
import { AxiosError } from 'axios';

export const PostListComponent: React.FC = () => {
    const [allPosts, setAllPosts] = useState<Post[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isCreating, setIsCreating] = useState<boolean>(false);
    const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [currentPage, setCurrentPage] = useState<number>(1);
    const postsPerPage = 5;

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setError: setFormError
    } = useForm<CreatePostFormData>();

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await PostService.getAllPosts();
            setAllPosts(response.data.reverse());
            setCurrentPage(1);
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                if (error.response) {
                    if (error.response.status === 401) {
                        setError('Unauthorized. Access denied.');
                        console.log(error.message);
                    } else if (error.response.status === 404) {
                        setError('Resource hasn\'t been found 404');
                        console.log(error.message);
                    } else {
                        setError('Error has occured.');
                        console.log(error.response.status + error.message);
                    }
                } else if (error.request) {
                    console.log(error.request)
                } else {
                    console.log('Error', error.toJSON());
                }
                console.log(error.config);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const onSubmit: SubmitHandler<CreatePostFormData> = async (data) => {
        setIsCreating(true);

        try {
            const response = await PostService.createPost(data);

            const newPost: Post = {
                id: `temp-${Date.now()}`,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                title: response.data.title,
                content: response.data.content,
                published: response.data.published,
                authorId: 'current-user'
            };
            toast.success('Post has been successfully created!',
                {
                    position: "bottom-right",
                    autoClose: 5000,
                    hideProgressBar: true,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: false,
                    progress: undefined,
                    theme: 'dark',
                    className: 'custom-success-toast'
                }
            )
            setAllPosts(prev => [newPost, ...prev]);
            reset();
            setShowCreateForm(false);
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                if (error.response) {
                    if (error.response.status === 400) {
                        setFormError('title', { message: 'Invalid post data' });
                    } else if (error.response.status === 401) {
                        setFormError('title', { message: 'You must be logged in to create posts' });
                    } else {
                        setFormError('title', { message: 'Failed to create post. Please try again.' });
                    }
                    toast.error('Could not create a post!',
                        {
                            position: "bottom-right",
                            autoClose: 5000,
                            hideProgressBar: true,
                            closeOnClick: true,
                            pauseOnHover: true,
                            draggable: false,
                            progress: undefined,
                            theme: 'light',
                            className: 'custom-error-toast'
                        }
                    )
                } else if (error.request) {
                    console.log(error.request);
                } else {
                    console.log(error.toJSON());
                }
                console.log(error.config);
            }
        } finally {
            setIsCreating(false);
        }
    };

    const toggleCreateForm = () => {
        setShowCreateForm(!showCreateForm);
        if (showCreateForm) {
            reset();
        }
    };

    const filteredPosts = allPosts.filter(post =>
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const totalPages = Math.ceil(filteredPosts.length / postsPerPage);

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(prev => prev + 1);
        }
    };

    const handlePreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(prev => prev - 1);
        }
    };

    const currentPosts = filteredPosts.slice(
        (currentPage - 1) * postsPerPage,
        currentPage * postsPerPage
    );

    if (isLoading) {
        return (
            <div className="min-h-screen bg-dark-300 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin h-12 w-12 border-b-2 border-brown mx-auto mb-4"></div>
                    <p className="text-gray-300">Loading posts...</p>
                </div>
            </div>
        );
    }

    const PaginationControls = () => (
        <div className="flex justify-center items-center space-x-4 mt-8">
            <button
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                className="flex items-center px-4 py-2 text-sm text-gray-300 hover:text-white border border-dark-400 hover:border-brown disabled:opacity-50 cursor-not-allowed"
            >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
            </button>
            <span className="text-gray-400">
                Page {currentPage} of {totalPages}
            </span>
            <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="flex items-center px-4 py-2 text-sm text-gray-300 hover:text-white border border-dark-400 hover:border-brown disabled:opacity-50 cursor-not-allowed"
            >
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
            </button>
        </div>
    );

    return (
        <div className="min-h-screen bg-dark-300 py-8 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl text-white mb-2">Posts</h1>
                            <p className="text-gray-300">
                                {allPosts.length} {allPosts.length === 1 ? 'post' : 'posts'} total
                            </p>
                        </div>
                        <div className="flex items-center space-x-3">
                            <button
                                onClick={fetchPosts}
                                className="p-2 rounded-full text-white bg-dark-400 hover:bg-brown/80"
                            >
                                <RefreshCw className="w-5 h-5" />
                            </button>
                            <button
                                onClick={toggleCreateForm}
                                className="flex items-center px-4 py-2 text-sm text-white bg-brown hover:bg-brown/80 rounded-md"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Create Post
                                {showCreateForm ? (
                                    <ChevronUp className="h-4 w-4 ml-2" />
                                ) : (
                                    <ChevronDown className="h-4 w-4 ml-2" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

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
                {showCreateForm && (
                    <div className="mb-8 bg-dark-400 border rounded-lg p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl text-white">Create New Post</h2>
                            <button
                                onClick={toggleCreateForm}
                                className="text-gray-400 hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <div>
                                <label htmlFor="title" className="block text-sm text-gray-300 mb-2">
                                    Title
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Type className="h-5 w-5 text-gray-500" />
                                    </div>
                                    <input
                                        id="title"
                                        type="text"
                                        {...register('title', {
                                            required: 'Title is required',
                                            minLength: {
                                                value: 3,
                                                message: 'Title must be at least 3 characters'
                                            }
                                        })}
                                        className={`block w-full pl-10 pr-3 py-3 border bg-dark-300 text-light-100 placeholder-gray-500 ${errors.title ? 'border-red-500' : 'border-dark-400'
                                            }`}
                                        placeholder="Enter post title"
                                    />
                                </div>
                                {errors.title && (
                                    <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="content" className="block text-sm text-gray-300 mb-2">
                                    Content
                                </label>
                                <div className="relative">
                                    <div className="absolute top-3 left-3 pointer-events-none">
                                        <FileText className="h-5 w-5 text-gray-500" />
                                    </div>
                                    <textarea
                                        id="content"
                                        rows={6}
                                        {...register('content', {
                                            required: 'Content is required',
                                            minLength: {
                                                value: 10,
                                                message: 'Content must be at least 10 characters'
                                            }
                                        })}
                                        className={`block w-full pl-10 pr-3 py-3 border bg-dark-300 text-light-100 placeholder-gray-500 resize-none ${errors.content ? 'border-red-500' : 'border-dark-400'
                                            }`}
                                        placeholder="Write your content here..."
                                    />
                                </div>
                                {errors.content && (
                                    <p className="mt-1 text-sm text-red-400">{errors.content.message}</p>
                                )}
                            </div>

                            <div className="flex justify-end space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={toggleCreateForm}
                                    className="px-4 py-2 text-sm text-gray-300 hover:text-white border border-dark-400 hover:border-gray-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isCreating}
                                    className="px-4 py-2 text-sm text-white bg-brown hover:bg-brown/80 disabled:opacity-50 cursor-not-allowed rounded-md"
                                >
                                    {isCreating ? (
                                        <div className="flex items-center">
                                            <div className="animate-spin h-4 w-4 border-b-2 border-white mr-2"></div>
                                            Creating...
                                        </div>
                                    ) : (
                                        'Create Post'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
                {error && (
                    <div className="mb-6 bg-red-900/20 border border-red-500 rounded-lg p-4">
                        <p className="text-red-400">{error}</p>
                    </div>
                )}
                <div className="space-y-6">
                    {currentPosts.length === 0 ? (
                        <div className="text-center py-12 text-gray-400">
                            {searchQuery !== '' ? (
                                "No posts found matching your search."
                            ) : allPosts.length === 0 ? (
                                <div>
                                    <FileText className="h-16 w-16 text-gray-500 mx-auto mb-4" />
                                    <h3 className="text-gray-400">No posts yet</h3>
                                </div>
                            ) : (
                                "No posts to display on this page."
                            )}
                        </div>
                    ) : (
                        currentPosts.map((post) => (
                            <PostComponent
                                key={post.id}
                                post={post}
                            />
                        ))
                    )}
                </div>
                {filteredPosts.length > postsPerPage && <PaginationControls />}
            </div>
            <ToastContainer />
        </div>
    );
};