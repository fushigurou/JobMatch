import { useState, useEffect } from 'react';
import api from '../services/api';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
    const [user, setUser]       = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            api.get('/api/profile')
                .then(res => setUser(res.data))
                .catch(() => localStorage.removeItem('token'))
                .finally(() => setLoading(false));
        } else {
            setTimeout(() => setLoading(false), 0);
        }
    }, []);

    const login = async (email, password) => {
        localStorage.removeItem('token');
        const res = await api.post('/api/login', { email, password });
        if (!res.data?.token) {
            throw new Error('Login did not return a session token.');
        }

        localStorage.setItem('token', res.data.token);
        const profile = await api.get('/api/profile');
        setUser(profile.data);
        return profile.data;
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        window.location.href = '/login';
    };

    return (
        <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}
