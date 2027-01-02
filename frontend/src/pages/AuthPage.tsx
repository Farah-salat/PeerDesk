import { useState, type FormEvent } from 'react';
import { apiRequest } from '../api/client';
import type { User, UserRole } from '../types';


interface AuthPageProps {
    onSuccess: (token: string, user: User) => void;
}

export function AuthPage({ onSuccess }: AuthPageProps) {
    const [isRegister, setIsRegister] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<UserRole>('learner');
    const [subjects, setSubjects] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const endpoint = isRegister ? '/auth/register' : '/auth/login';
            const payload = isRegister
                ? {
                    name,
                    email,
                    password,
                    role,
                    subjects: subjects
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                }
                : { email, password };

            const res = await apiRequest<{ accessToken: string; user: User }>(endpoint, {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            onSuccess(res.accessToken, res.user);
        } catch (err: any) {
            setError(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="card">
            <h2>{isRegister ? 'Create PeerDesk Account' : 'Sign In to PeerDesk'}</h2>
            <p className="muted">Connect with peer tutors across Kenya (SDG 4)</p>

            {error && <div className="alert error">{error}</div>}

            <form onSubmit={handleSubmit} className="stack">
                {isRegister && (
                    <>
                        <label>
                            Full Name
                            <input
                                type="text"
                                required
                                minLength={2}
                                placeholder="e.g. Amina Hassan"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </label>

                        <label>
                            I am joining as a
                            <select value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
                                <option value="learner">Learner (Book study sessions)</option>
                                <option value="tutor">Tutor (Host study sessions)</option>
                            </select>
                        </label>

                        <label>
                            Subjects (comma-separated)
                            <input
                                type="text"
                                placeholder="e.g. Calculus, Python, Accounting"
                                value={subjects}
                                onChange={(e) => setSubjects(e.target.value)}
                            />
                        </label>
                    </>
                )}

                <label>
                    Email
                    <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </label>

                <label>
                    Password (min 6 characters)
                    <input
                        type="password"
                        required
                        minLength={6}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </label>

                <button type="submit" className="btn primary" disabled={loading}>
                    {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
                </button>
            </form>

            <button
                type="button"
                className="btn link"
                onClick={() => {
                    setIsRegister(!isRegister);
                    setError('');
                }}
            >
                {isRegister ? 'Already have an account? Sign in' : 'New to PeerDesk? Create an account'}
            </button>
        </section>
    );
}
