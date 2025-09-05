import React, { useState } from 'react';
import { Eye, EyeOff, User, Mail, Lock } from 'lucide-react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useAuth } from '../Context/auth.context';
import { useNavigate } from 'react-router';
import type { SignupData } from '../Misc/interfaces';
import '../Styles/signup.css'
import { AxiosError } from 'axios';

interface SignupFormData extends SignupData {
    confirmPassword: string;
    terms: boolean;
}

export const SignupComponent: React.FC = () => {
    const { signup } = useAuth();
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
        setError
    } = useForm<SignupFormData>();

    const watchPassword = watch('password');

    const onSubmit: SubmitHandler<SignupFormData> = async (data) => {
        setIsLoading(true);

        try {
            const { ...signupData } = data;

            const response = await signup(signupData);
            if (response.status === 200 || response.status === 201) {
                navigate('/posts');
            }
        } catch (error: unknown) {
            if (error instanceof AxiosError) {

                if (error.response) {
                    if (error.response.status === 409) {
                        setError('email', { message: 'Email already exists' });
                    } else if (error.response.status === 400) {
                        setError('email', { message: 'Invalid signup data' });
                    } else {
                        setError('email', { message: 'Error has occured.' });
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

    return (
        <div className="min-h-screen bg-dark-300 flex items-center justify-center px-4 sm:px-6 lg:px-8">
            <div className="max-w-lg w-full space-y-8 border-dark-300 rounded-2xl p-10 bg-dark-400">
                <div className="text-center space-y-6 mb-5">
                    <h2 className="text-3xl font-bold text-white">
                        Create Account
                    </h2>
                    <p className="text-gray-300">
                        Join us today and get started
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-10">
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="firstname" className="block text-sm font-medium text-gray-300 mb-2">
                                    First Name
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <User className="h-5 w-5 text-gray-500" />
                                    </div>
                                    <input
                                        id="firstname"
                                        type="text"
                                        {...register('firstname', {
                                            required: 'First name is required',
                                            minLength: {
                                                value: 1,
                                                message: 'First name cannot be empty'
                                            }
                                        })}
                                        className={`w-full pl-10 py-3 rounded-lg bg-dark-300 text-light-100 placeholder-gray-500}`}
                                        placeholder="John"
                                    />
                                </div>
                                {errors.firstname && (
                                    <p className="mt-1 text-sm text-red-400">{errors.firstname.message}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="secondname" className="block text-sm font-medium text-gray-300 mb-2">
                                    Last Name
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <User className="h-5 w-5 text-gray-500" />
                                    </div>
                                    <input
                                        id="secondname"
                                        type="text"
                                        {...register('secondname', {
                                            required: 'Last name is required',
                                            minLength: {
                                                value: 1,
                                                message: 'Last name cannot be empty'
                                            }
                                        })}
                                        className={`block w-full pl-10 pr-3 py-3 rounded-lg bg-dark-300 text-light-100 placeholder-gray-500`}
                                        placeholder="Doe"
                                    />
                                </div>
                                {errors.secondname && (
                                    <p className="mt-1 text-sm text-red-400">{errors.secondname.message}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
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
                                    className={`block w-full pl-10 pr-3 py-3 rounded-lg bg-dark-300 text-light-100 placeholder-gray-500`}
                                    placeholder="john.doe@example.com"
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
                                            value: 8,
                                            message: 'Password must be at least 8 characters'
                                        }
                                    })}
                                    className={`block w-full pl-10 pr-12 py-3 rounded-lg bg-dark-300 text-light-100 placeholder-gray-500`}
                                    placeholder="Create a strong password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5 text-light-100 hover:text-gray-300" />
                                    ) : (
                                        <Eye className="h-5 w-5 text-gray-500 hover:text-gray-300" />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
                                Confirm Password
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-500" />
                                </div>
                                <input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    {...register('confirmPassword', {
                                        required: 'Please confirm your password',
                                        validate: (value) =>
                                            value === watchPassword || 'Passwords do not match'
                                    })}
                                    className={`block w-full pl-10 pr-12 py-3 rounded-lg bg-dark-300 text-light-100 placeholder-gray-500`}
                                    placeholder="Confirm your password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="h-5 w-5 text-light-100 hover:text-gray-300" />
                                    ) : (
                                        <Eye className="h-5 w-5 text-gray-500 hover:text-gray-300" />
                                    )}
                                </button>
                            </div>
                            {errors.confirmPassword && (
                                <p className="mt-1 text-sm text-red-400">{errors.confirmPassword.message}</p>
                            )}
                        </div>
                    </div>
                    {errors.terms && (
                        <p className="mt-1 text-sm text-red-400">{errors.terms.message}</p>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="cursor-pointer group relative w-full flex justify-center py-3 px-4 border-transparent text-sm font-medium rounded-lg text-white bg-brown hover:bg-brown/80 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <div className="flex items-center">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Creating account...
                            </div>
                        ) : (
                            'Create Account'
                        )}
                    </button>
                </form>

                <div className="text-center">
                    <p className="text-sm text-gray-300">
                        Already have an account?{' '}
                        <a href="/login" className="font-medium text-brown hover:text-brown/80">
                            Sign in here
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
};
