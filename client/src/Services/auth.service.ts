/* eslint-disable @typescript-eslint/no-explicit-any */
import { type AxiosResponse } from 'axios';
import type { LoginCredentials, SignupData, AuthResponse, RefreshTokenResponse, User } from '../Misc/interfaces';
import apiClient from './apiClient';

export class TokenManager {
    static getAccessToken(): string | null {
        return localStorage.getItem('accessToken');
    }

    static getRefreshToken(): string | null {
        return localStorage.getItem('refreshToken');
    }

    static setTokens(accessToken: string, refreshToken: string): void {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
    }

    static clearTokens(): void {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
    }

    static hasTokens(): boolean {
        return !!(this.getAccessToken() && this.getRefreshToken());
    }

    static setUser(user: User): void {
        localStorage.setItem('user', JSON.stringify(user));
    }

    static getUser(): User | null {
        const userJson = localStorage.getItem('user');
        if (userJson) {
            try {
                return JSON.parse(userJson);
            } catch (error) {
                console.error("Failed to parse user from local storage:", error);
                return null;
            }
        }
        return null;
    }
}

export class AuthService {
    static async login(credentials: LoginCredentials): Promise<AxiosResponse<AuthResponse>> {
        const response = await apiClient.post<AuthResponse>('/auth/login', {
            email: credentials.email,
            password: credentials.password
        });
        if (response.data.accessToken && response.data.refreshToken) {
            TokenManager.setTokens(response.data.accessToken, response.data.refreshToken);
            if (response.data.user) {
                TokenManager.setUser(response.data.user);
            }
        }
        console.log(TokenManager.getAccessToken());
        return response;
    }

    static async signup(signupData: SignupData): Promise<AxiosResponse<AuthResponse>> {
        const apiPayload = {
            email: signupData.email,
            password: signupData.password,
            firstname: signupData.firstname,
            lastname: signupData.secondname
        };
        const response = await apiClient.post<AuthResponse>('/auth/signup', apiPayload);
        if (response.data.accessToken && response.data.refreshToken) {
            TokenManager.setTokens(response.data.accessToken, response.data.refreshToken);
            if (response.data.user) {
                TokenManager.setUser(response.data.user);
            }
        }
        return response;
    }

    static async refreshToken(): Promise<string | null> {
        try {
            const refreshToken = TokenManager.getRefreshToken();
            if (!refreshToken) {
                throw new Error('No refresh token available');
            }
            const response = await apiClient.post<RefreshTokenResponse>('/auth/refresh-token', {
                token: refreshToken
            });
            const newAccessToken = response.data.access_token;
            const currentRefreshToken = TokenManager.getRefreshToken();
            if (currentRefreshToken) {
                TokenManager.setTokens(newAccessToken, currentRefreshToken);
            }
            return newAccessToken;
        } catch (error: any) {
            TokenManager.clearTokens();
            console.log(error)

            return null;
        }
    }

    static async validateToken(): Promise<boolean> {
        try {
            const accessToken = TokenManager.getAccessToken();
            if (!accessToken) {
                return false;
            }
            const newToken = await this.refreshToken();
            return !!newToken;
        } catch (error: any) {
            console.log(error)
            return false;
        }
    }

    static async logout(): Promise<void> {
        try {
            const refreshToken = TokenManager.getRefreshToken();
            if (refreshToken) {
                await apiClient.post('/auth/logout', {
                    token: refreshToken
                });
            }
        } catch (error: any) {
            console.log('Auth service: logout has encountred error???', error)
        } finally {
            TokenManager.clearTokens();
        }
    }

    static isAuthenticated(): boolean {
        return TokenManager.hasTokens();
    }
}