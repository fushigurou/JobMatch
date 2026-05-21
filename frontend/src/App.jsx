import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAuth } from './context/useAuth';
import AppLayout from './components/AppLayout';
import Auth from './pages/Auth';
import Admin from './pages/Admin';
import Chat from './pages/Chat';
import Freelance from './pages/Freelance';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Search from './pages/Search';
import './style/AppShell.css';

function AppStatus({ message }) {
    return <div className="app-status-screen">{message}</div>;
}

function PrivateRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <AppStatus message="Loading your workspace..." />;
    }

    return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <AppStatus message="Checking your session..." />;
    }

    return user ? <Navigate to="/home" replace /> : children;
}

function AppRoutes() {
    return (
        <Routes>
            <Route
                path="/login"
                element={
                    <PublicRoute>
                        <Auth />
                    </PublicRoute>
                }
            />

            <Route
                element={
                    <PrivateRoute>
                        <AppLayout />
                    </PrivateRoute>
                }
            >
                <Route index element={<Navigate to="/home" replace />} />
                <Route path="home" element={<Home />} />
                <Route path="search" element={<Search />} />
                <Route path="freelance" element={<Freelance />} />
                <Route path="chat" element={<Chat />} />
                <Route path="profile" element={<Profile />} />
                <Route path="admin" element={<Admin />} />
                <Route path="*" element={<Navigate to="/home" replace />} />
            </Route>
        </Routes>
    );
}

export default function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <BrowserRouter>
                    <AppRoutes />
                </BrowserRouter>
            </AuthProvider>
        </ThemeProvider>
    );
}
