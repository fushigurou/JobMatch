import { Outlet } from 'react-router-dom';
import AppNavbar from './AppNavbar';

export default function AppLayout() {
    return (
        <div className="app-shell">
            <AppNavbar />

            <main className="app-shell__main">
                <Outlet />
            </main>
        </div>
    );
}
