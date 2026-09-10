import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            const response = await api.post('/auth/login', { email, password });
            login(response.data.token);
            navigate('/dashboard');
        } catch {
            setError('Invalid email or password');
        }
    };

    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--ink)',
            }}
        >
            <div
                className="card"
                style={{
                    width: '380px',
                    borderTop: '4px solid var(--accent)',
                }}
            >
                <h1 style={{ marginBottom: 'var(--space-1)' }}>Welcome back</h1>
                <p style={{ color: 'var(--slate)', marginBottom: 'var(--space-5)', fontSize: '0.9rem' }}>
                    Log in to your Study Planner
                </p>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: 'var(--space-1)', color: 'var(--slate)' }}>
                            Email
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{ width: '100%' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: 'var(--space-1)', color: 'var(--slate)' }}>
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{ width: '100%' }}
                        />
                    </div>

                    {error && <p className="error-text">{error}</p>}

                    <button type="submit" style={{ width: '100%', padding: 'var(--space-3)' }}>
                        Log In
                    </button>
                </form>

                <p style={{ marginTop: 'var(--space-5)', fontSize: '0.85rem', color: 'var(--slate)', textAlign: 'center' }}>
                    Don't have an account? <Link to="/register">Register</Link>
                </p>
            </div>
        </div>
    );
}
