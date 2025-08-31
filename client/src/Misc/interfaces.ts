export interface LoginCredentials {
    email: string;
    password: string;
}

export interface SignupData {
    email: string;
    password: string;
    firstname: string;
    secondname: string; 
}

export interface User {
    _id: string;
    username: string;
    email: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    user?: User;
}

export interface RefreshTokenResponse {
    access_token: string;
}

export interface ApiError {
    message: string;
    status: number;
    errors?: Record<string, string[]>;
}