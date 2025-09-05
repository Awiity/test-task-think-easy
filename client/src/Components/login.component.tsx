import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import type { LoginCredentials } from '../Misc/interfaces';
import { useAuth } from '../Context/auth.context';
import { useNavigate } from 'react-router';
import '../Styles/login.css'
import { AxiosError } from 'axios';

export const LoginComponent: React.FC = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError
    } = useForm<LoginCredentials>();

    const onSubmit: SubmitHandler<LoginCredentials> = async (data) => {
        setIsLoading(true);

        try {
            const response = await login(data);
            if (response.status === 200) {
                navigate('/posts');
            }
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                // https://axios-http.com/docs/handling_errors
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                if (error.response) {
                    if (error.response?.status === 401) {
                        console.log(error.request)
                        setError('email', { message: 'Invalid email or password' });
                        setError('password', { message: 'Invalid email or password' });
                    } else if (error.response.status === 404) {
                        setError('email', { message: 'Request was sent to a non-existent path. Check console. 404' })
                        console.log(error.response.status + error.message);
                    } else {
                        setError('email', { message: 'Login failed. Please try again.' });
                        console.log(error.response.status + error.message)
                    }
                } else if (error.request) {
                    // The request was made but no response was received
                    // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                    // http.ClientRequest in node.js
                    console.log(error.request)

                } else {
                    console.log('Error', error.message);
                }
                console.log(error.config);
            } else if (error instanceof Error) {
                console.log(error.message)
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-dark-300 flex items-center justify-center px-4 sm:px-6 lg:px-8">
            <div className="max-w-lg w-full space-y-8 border-dark-300 rounded-2xl p-10 bg-dark-400">
                <div className="text-center space-y-6 mb-5">
                    <h2 className="text-3xl font-bold text-white">
                        Welcome Back
                    </h2>
                    <p className="text-gray-300">
                        Sign in to your account
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-10">
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2 ">
                                Email Address
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-500" />
                                </div>
                                <input
                                    id="email"
                                    type="email"
                                    {...register('email', {
                                        required: 'Email is required',
                                        pattern: {
                                            value: /\S+@\S+\.\S+/,
                                            message: 'Email is invalid'
                                        }
                                    })}
                                    className={`w-full pl-10 py-3 rounded-lg bg-dark-300 text-light-100 placeholder-gray-500`}
                                    placeholder="Enter your email"
                                />
                            </div>
                            {errors.email && (
                                <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-500" />
                                </div>
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    {...register('password', {
                                        required: 'Password is required',
                                        minLength: {
                                            value: 6,
                                            message: 'Password must be at least 6 characters'
                                        }
                                    })}
                                    className={`w-full pl-10 py-3 rounded-lg bg-dark-300 text-light-100 placeholder-gray-500`}
                                    placeholder="Enter your password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                >
                                    {showPassword ? (
                                        <EyeOff className="cursor-pointer h-5 w-5 text-light-100 hover:text-gray-300" />
                                    ) : (
                                        <Eye className="cursor-pointer h-5 w-5 text-gray-500 hover:text-gray-300" />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>
                            )}
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <a href='/signup' className='decoration-0 text-light-100 font-medium text-sm hover:text-brown'>New here? Create an account</a>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="mt-5 cursor-pointer w-full py-3 px-4 border border-transparent text-md rounded-md text-white bg-brown hover:bg-brown/80"
                    >
                        {isLoading ? (
                            <div className="flex items-center">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Signing in...
                            </div>
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};
