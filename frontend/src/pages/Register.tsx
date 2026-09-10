import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            const response = await api.post('/auth/register', { email, password, fullName });
            login(response.data.token);
            navigate('/dashboard');
        } catch (err: any) {
            const fieldErrors = err.response?.data?.fieldErrors;
            if (fieldErrors) {
                setError(Object.values(fieldErrors).join(', '));
            } else {
                setError('Registration failed. Try a different email.');
            }
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--ink)' }}>
            <div className="card" style={{ width: '380px', borderTop: '4px solid var(--accent)' }}>
                <h1 style={{ marginBottom: 'var(--space-1)' }}>Create your account</h1>
                <p style={{ color: 'var(--slate)', marginBottom: 'var(--space-5)', fontSize: '0.9rem' }}>
                    Start planning your semester
                </p>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: 'var(--space-1)', color: 'var(--slate)' }}>Full Name</label>
                        <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required style={{ width: '100%' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: 'var(--space-1)', color: 'var(--slate)' }}>Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: 'var(--space-1)', color: 'var(--slate)' }}>Password</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%' }} />
                        <p style={{ fontSize: '0.75rem', color: 'var(--slate)', marginTop: 'var(--space-1)' }}>At least 8 characters</p>
                    </div>

                    {error && <p className="error-text">{error}</p>}

                    <button type="submit" style={{ width: '100%', padding: 'var(--space-3)' }}>Create Account</button>
                </form>

                <p style={{ marginTop: 'var(--space-5)', fontSize: '0.85rem', color: 'var(--slate)', textAlign: 'center' }}>
                    Already have an account? <Link to="/login">Log In</Link>
                </p>
            </div>
        </div>
    );
}