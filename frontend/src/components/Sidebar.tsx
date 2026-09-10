import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/courses', label: 'Courses' },
    { to: '/study-sessions', label: 'Study Sessions' },
    { to: '/schedule', label: 'Schedule' },
    { to: '/attendance', label: 'Attendance' },
    { to: '/semester', label: 'Semester' },
];

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
    const { logout } = useAuth();

    return (
        <aside
            style={{
                width: '220px',
                minHeight: '100vh',
                background: 'var(--ink)',
                color: '#fff',
                display: 'flex',
                flexDirection: 'column',
                padding: 'var(--space-5) var(--space-4)',
                position: 'sticky',
                top: 0,
            }}
        >
            <h2 style={{ color: '#fff', fontFamily: 'var(--font-heading)', marginBottom: 'var(--space-6)' }}>
                Study Planner
            </h2>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', flex: 1 }}>
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={onNavigate}
                        style={({ isActive }) => ({
                            color: isActive ? '#fff' : 'var(--slate-light)',
                            background: isActive ? 'var(--ink-light)' : 'transparent',
                            padding: 'var(--space-2) var(--space-3)',
                            borderRadius: 'var(--radius)',
                            fontSize: '0.9rem',
                            fontWeight: 500,
                            textDecoration: 'none',
                        })}
                    >
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <button
                onClick={logout}
                className="secondary"
                style={{ color: 'var(--slate-light)', borderColor: 'var(--ink-light)' }}
            >
                Log Out
            </button>
        </aside>
    );
}
