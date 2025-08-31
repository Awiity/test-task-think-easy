import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { AxiosResponse } from "axios";
import { AuthService, TokenManager } from '../Services/auth.service';
import type { LoginCredentials, SignupData, AuthResponse, User } from '../Misc/interfaces';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (credentials: LoginCredentials) => Promise<AxiosResponse<AuthResponse>>;
    signup: (data: SignupData) => Promise<AxiosResponse<AuthResponse>>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const storedUser = TokenManager.getUser(); 
                if (storedUser) {
                    const isValid = await AuthService.validateToken();
                    if (isValid) {
                        setUser(storedUser);
                    } else {
                        TokenManager.clearTokens();
                    }
                }
            } catch (error) {
                console.error("Authentication check failed:", error);
                TokenManager.clearTokens();
            } finally {
                setIsLoading(false);
            }
        };

        loadUser();
    }, []);

    const login = async (credentials: LoginCredentials): Promise<AxiosResponse<AuthResponse>> => {
        const response = await AuthService.login(credentials);
        if (response.data.user) {
            setUser(response.data.user);
            TokenManager.setUser(response.data.user); 
        }
        return response;
    };

    const signup = async (data: SignupData): Promise<AxiosResponse<AuthResponse>> => {
        const response = await AuthService.signup(data);
        if (response.data.user) {
            setUser(response.data.user);
            TokenManager.setUser(response.data.user);
        }
        return response;
    };

    const logout = async (): Promise<void> => {
        await AuthService.logout();
        setUser(null);
        TokenManager.clearTokens();
    };

    const value = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};