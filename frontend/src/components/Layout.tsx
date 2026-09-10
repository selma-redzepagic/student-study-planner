import { useState, type ReactNode } from 'react';
import Sidebar from './Sidebar';

export default function Layout({ children }: { children: ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div style={{ display: 'flex', position: 'relative' }}>
            <button
                className="secondary"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                style={{
                    display: 'none',
                    position: 'fixed',
                    top: 'var(--space-3)',
                    left: 'var(--space-3)',
                    zIndex: 20,
                }}
                id="sidebar-toggle"
            >
                ☰ Menu
            </button>

            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    style={{
                        display: 'none',
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.4)',
                        zIndex: 15,
                    }}
                    id="sidebar-overlay"
                />
            )}

            <div className={sidebarOpen ? 'sidebar-wrapper open' : 'sidebar-wrapper'}>
                <Sidebar onNavigate={() => setSidebarOpen(false)} />
            </div>

            <main style={{ flex: 1, padding: 'var(--space-6) var(--space-7)' }}>
                {children}
            </main>
        </div>
    );
}

