import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/useTheme';

export default function ThemeToggle({ className = '' }) {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === 'dark';
    const Icon = isDark ? Sun : Moon;
    const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';

    return (
        <button
            type="button"
            className={`theme-toggle${className ? ` ${className}` : ''}`}
            aria-label={label}
            title={label}
            onClick={toggleTheme}
        >
            <Icon size={20} />
        </button>
    );
}
