import axios from 'axios';
import { TokenManager } from './auth.service';
import { useNavigate } from 'react-router';

const API_BASE_URL = 'https://frontend-test-be.stage.thinkeasy.cz';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: false,
});

apiClient.interceptors.request.use(
    (config) => {
        const token = TokenManager.getAccessToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const navigate = useNavigate();
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const refreshToken = TokenManager.getRefreshToken();
                if (!refreshToken) {
                    navigate('/login')
                    return Promise.reject(error);
                }
                const response = await apiClient.post('/auth/refresh-tokens', { refreshToken });
                const { accessToken } = response.data;
                TokenManager.setTokens(accessToken, refreshToken);
                originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                return apiClient(originalRequest);
            } catch (refreshError) {
                TokenManager.clearTokens();
                navigate('/login')

                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

export default apiClient;