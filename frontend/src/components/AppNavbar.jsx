import {
    Bell,
    BriefcaseBusiness,
    House,
    MapPin,
    MessageSquare,
    Search as SearchIcon,
    Shield,
    UserRound,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const navItems = [
    { to: '/home', label: 'Home', icon: House },
    { to: '/search', label: 'Search', icon: SearchIcon },
    { to: '/freelance', label: 'Freelance', icon: BriefcaseBusiness },
    { to: '/chat', label: 'Chat', icon: MessageSquare },
    { to: '/profile', label: 'Profile', icon: UserRound },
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

function getInitials(label) {
    return label
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'JM';
}

export default function AppNavbar() {
    const { user } = useAuth();
    const displayName = getDisplayName(user);
    const badgeLabel = getBadgeLabel(user?.role);
    const avatarUrl = user?.youth_profile?.avatar_url || user?.company_profile?.logo_url || '';
    const avatarStyle = avatarUrl ? { backgroundImage: `url(${avatarUrl})` } : undefined;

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
                    <span className="app-role-badge">{badgeLabel}</span>

                    <button type="button" className="app-navbar__icon-button" aria-label="Notifications">
                        <Bell size={22} />
                        <span className="app-navbar__notification-dot" />
                    </button>

                    <Link to="/profile" className="app-avatar-link" aria-label={`${displayName} profile`}>
                        <span className="app-avatar" style={avatarStyle}>
                            {!avatarUrl ? getInitials(displayName) : null}
                        </span>
                    </Link>
                </div>
            </div>
        </header>
    );
}
