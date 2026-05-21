import { useEffect, useRef, useState } from 'react';
import {
    Bell,
    BriefcaseBusiness,
    ChevronDown,
    House,
    LogOut,
    MapPin,
    MessageSquare,
    Search as SearchIcon,
    Shield,
    UserRound,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import ThemeToggle from './ThemeToggle';

const navItems = [
    { to: '/home', label: 'Home', icon: House },
    { to: '/search', label: 'Search', icon: SearchIcon },
    { to: '/freelance', label: 'Freelance', icon: BriefcaseBusiness },
    { to: '/chat', label: 'Chat', icon: MessageSquare },
    { to: '/admin', label: 'Admin', icon: Shield },
];

function getDisplayName(user) {
    const youthName = [user?.youth_profile?.first_name, user?.youth_profile?.last_name]
        .filter(Boolean)
        .join(' ')
        .trim();

    if (youthName) {
        return youthName;
    }

    if (user?.company_profile?.name) {
        return user.company_profile.name;
    }

    if (user?.email) {
        return user.email.split('@')[0];
    }

    return 'Member';
}

function getBadgeLabel(role) {
    const normalizedRole = String(role || '').toLowerCase();

    if (normalizedRole === 'admin') {
        return 'STAFF';
    }

    if (normalizedRole === 'user') {
        return 'MEMBER';
    }

    return 'TEAM';
}

function getHeadline(user) {
    if (user?.youth_profile?.title) {
        return user.youth_profile.title;
    }

    if (user?.company_profile?.website) {
        return user.company_profile.website;
    }

    return 'Add your specialization';
}

function getInitials(label) {
    return label
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'JM';
}

export default function AppNavbar() {
    const { user, logout } = useAuth();
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const profileMenuRef = useRef(null);
    const displayName = getDisplayName(user);
    const headline = getHeadline(user);
    const badgeLabel = getBadgeLabel(user?.role);
    const avatarUrl = user?.youth_profile?.avatar_url || user?.company_profile?.logo_url || '';
    const avatarStyle = avatarUrl ? { backgroundImage: `url(${avatarUrl})` } : undefined;

    useEffect(() => {
        if (!isProfileMenuOpen) {
            return undefined;
        }

        const handlePointerDown = (event) => {
            if (!profileMenuRef.current?.contains(event.target)) {
                setIsProfileMenuOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsProfileMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isProfileMenuOpen]);

    const handleLogout = () => {
        setIsProfileMenuOpen(false);
        logout();
    };

    return (
        <header className="app-navbar">
            <div className="app-navbar__inner">
                <Link to="/home" className="app-brand" aria-label="JobMatch home">
                    <span className="app-brand__icon">
                        <MapPin size={26} strokeWidth={2.2} />
                    </span>

                    <span className="app-brand__text">
                        <span className="app-brand__name">JobMatch</span>
                        <span className="app-brand__accent">TN</span>
                    </span>
                </Link>

                <nav className="app-navbar__nav" aria-label="Main navigation">
                    {navItems.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) =>
                                `app-navlink${isActive ? ' is-active' : ''}`
                            }
                        >
                            <Icon size={21} />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="app-navbar__actions">
                    <ThemeToggle />

                    <span className="app-role-badge">{badgeLabel}</span>

                    <button type="button" className="app-navbar__icon-button" aria-label="Notifications">
                        <Bell size={22} />
                        <span className="app-navbar__notification-dot" />
                    </button>

                    <div className="app-profile-menu" ref={profileMenuRef}>
                        <button
                            type="button"
                            className="app-avatar-button"
                            aria-label={`${displayName} menu`}
                            aria-haspopup="menu"
                            aria-expanded={isProfileMenuOpen}
                            onClick={() => setIsProfileMenuOpen((isOpen) => !isOpen)}
                        >
                            <span className="app-avatar" style={avatarStyle}>
                                {!avatarUrl ? getInitials(displayName) : null}
                            </span>
                            <ChevronDown
                                size={16}
                                className={`app-profile-menu__chevron${isProfileMenuOpen ? ' is-open' : ''}`}
                            />
                        </button>

                        {isProfileMenuOpen ? (
                            <div className="app-profile-dropdown" role="menu">
                                <div className="app-profile-dropdown__identity">
                                    <span className="app-profile-dropdown__avatar" style={avatarStyle}>
                                        {!avatarUrl ? getInitials(displayName) : null}
                                    </span>
                                    <div className="app-profile-dropdown__copy">
                                        <strong>{displayName}</strong>
                                        <span>{headline}</span>
                                    </div>
                                </div>

                                <Link
                                    to="/profile"
                                    className="app-profile-dropdown__view"
                                    role="menuitem"
                                    onClick={() => setIsProfileMenuOpen(false)}
                                >
                                    <UserRound size={18} />
                                    <span>View profile</span>
                                </Link>

                                <div className="app-profile-dropdown__divider" />

                                <button
                                    type="button"
                                    className="app-profile-dropdown__item"
                                    role="menuitem"
                                    onClick={handleLogout}
                                >
                                    <LogOut size={18} />
                                    <span>Logout</span>
                                </button>
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>
        </header>
    );
}
