import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000',
    headers: {
        'Content-Type': 'application/json',
    },
});

// attach JWT token to every request automatically
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    const requestUrl = String(config.url || '');
    const isPublicAuthRequest = requestUrl.includes('/api/login') || requestUrl.includes('/api/register');

    if (token && !isPublicAuthRequest) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
        if (typeof config.headers.delete === 'function') {
            config.headers.delete('Content-Type');
        } else {
            delete config.headers['Content-Type'];
        }
    }
    return config;
});

// handle expired token globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const requestUrl = String(error.config?.url || '');
        const isLoginRequest = requestUrl.includes('/api/login');

        if (error.response?.status === 401 && !isLoginRequest) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export function getApiErrorMessage(error, fallback = 'Request failed. Please try again.') {
    const data = error?.response?.data;

    if (data && typeof data === 'object') {
        return data.error || data.message || data.detail || data['hydra:description'] || fallback;
    }

    if (typeof data === 'string' && data.trim()) {
        return data.trim();
    }

    if (error?.response?.status === 403) {
        return 'You do not have permission to complete this request. Refresh the page and try again.';
    }

    return error?.message || fallback;
}

export default api;
