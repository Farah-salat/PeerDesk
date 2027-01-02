import { useEffect, useState, type FormEvent } from 'react';
import { apiRequest } from '../api/client';
import type { AcademicLevel, Booking, StudySession, User } from '../types';


interface DashboardPageProps {
    token: string;
    user: User;
}

export function DashboardPage({ token, user }: DashboardPageProps) {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [mySessions, setMySessions] = useState<StudySession[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Tutor create session form state
    const [title, setTitle] = useState('');
    const [subject, setSubject] = useState('');
    const [level, setLevel] = useState<AcademicLevel>('Undergraduate');
    const [description, setDescription] = useState('');
    const [scheduledAt, setScheduledAt] = useState('');
    const [maxSeats, setMaxSeats] = useState(10);
    const [creating, setCreating] = useState(false);

    async function loadDashboard() {
        setLoading(true);
        setError('');
        try {
            if (user.role === 'learner') {
                const data = await apiRequest<Booking[]>('/bookings/mine', {}, token);
                setBookings(data);
            } else {
                const data = await apiRequest<StudySession[]>('/sessions/mine', {}, token);
                setMySessions(data);
            }
        } catch (err: any) {
            setError(err.message || 'Failed to load dashboard');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDashboard();
    }, [user.role, token]);

    async function handleBookingAction(bookingId: string, action: 'complete' | 'cancel') {
        setError('');
        try {
            await apiRequest(`/bookings/${bookingId}/${action}`, { method: 'PATCH' }, token);
            await loadDashboard();
        } catch (err: any) {
            setError(err.message || `Could not ${action} booking`);
        }
    }

    async function handleCreateSession(e: FormEvent) {
        e.preventDefault();
        setCreating(true);
        setError('');
        try {
            await apiRequest(
                '/sessions',
                {
                    method: 'POST',
                    body: JSON.stringify({
                        title,
                        subject,
                        level,
                        description,
                        scheduledAt: new Date(scheduledAt).toISOString(),
                        maxSeats: Number(maxSeats),
                    }),
                },
                token,
            );
            setTitle('');
            setSubject('');
            setDescription('');
            setScheduledAt('');
            setMaxSeats(10);
            await loadDashboard();
        } catch (err: any) {
            setError(err.message || 'Failed to create study session');
        } finally {
            setCreating(false);
        }
    }

    async function handleDeleteSession(sessionId: string) {
        setError('');
        try {
            await apiRequest(`/sessions/${sessionId}`, { method: 'DELETE' }, token);
            await loadDashboard();
        } catch (err: any) {
            setError(err.message || 'Failed to delete session');
        }
    }

    return (
        <section className="stack">
            <div className="card">
                <h2>Welcome, {user.name}</h2>
                <p className="muted">Role: {user.role.toUpperCase()}</p>
            </div>

            {error && <div className="alert error">{error}</div>}

            {user.role === 'tutor' && (
                <form onSubmit={handleCreateSession} className="card stack">
                    <h3>Host a New Study Session</h3>
                    <label>
                        Session Title
                        <input
                            type="text"
                            required
                            minLength={4}
                            placeholder="e.g. Data Structures Past Paper Review"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </label>
                    <label>
                        Subject
                        <input
                            type="text"
                            required
                            placeholder="e.g. Computer Science"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                        />
                    </label>
                    <label>
                        Academic Level
                        <select value={level} onChange={(e) => setLevel(e.target.value as AcademicLevel)}>
                            <option value="Certificate">Certificate</option>
                            <option value="Diploma">Diploma</option>
                            <option value="Undergraduate">Undergraduate</option>
                            <option value="Bootcamp">Bootcamp</option>
                        </select>
                    </label>
                    <label>
                        Date & Time
                        <input
                            type="datetime-local"
                            required
                            value={scheduledAt}
                            onChange={(e) => setScheduledAt(e.target.value)}
                        />
                    </label>
                    <label>
                        Max Seats (1–50)
                        <input
                            type="number"
                            required
                            min={1}
                            max={50}
                            value={maxSeats}
                            onChange={(e) => setMaxSeats(Number(e.target.value))}
                        />
                    </label>
                    <label>
                        Description
                        <textarea
                            required
                            rows={3}
                            placeholder="Topics covered and what learners should bring"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </label>
                    <button type="submit" className="btn primary" disabled={creating}>
                        {creating ? 'Publishing...' : 'Publish Study Session'}
                    </button>
                </form>
            )}

            {loading && <div className="card state-box">Loading your dashboard...</div>}

            {!loading && user.role === 'learner' && bookings.length === 0 && (
                <div className="card state-box">
                    <h3>No booked sessions yet</h3>
                    <p className="muted">Browse open sessions and reserve your first seat!</p>
                </div>
            )}

            {!loading &&
                user.role === 'learner' &&
                bookings.map((b) => (
                    <article key={b._id} className="card stack">
                        <div className="row-between">
                            <span className="badge">{b.status.toUpperCase()}</span>
                            {b.sessionId && <span className="muted small">{b.sessionId.level}</span>}
                        </div>
                        <h3>{b.sessionId ? b.sessionId.title : 'Session removed by tutor'}</h3>
                        {b.sessionId && (
                            <p className="muted small">
                                {b.sessionId.subject} • {new Date(b.sessionId.scheduledAt).toLocaleString()}
                            </p>
                        )}
                        {b.status === 'booked' && (
                            <div className="btn-row">
                                <button
                                    type="button"
                                    className="btn primary"
                                    onClick={() => handleBookingAction(b._id, 'complete')}
                                >
                                    Mark Completed
                                </button>
                                <button
                                    type="button"
                                    className="btn danger"
                                    onClick={() => handleBookingAction(b._id, 'cancel')}
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                    </article>
                ))}

            {!loading && user.role === 'tutor' && mySessions.length === 0 && (
                <div className="card state-box">
                    <h3>You haven't hosted any sessions yet</h3>
                    <p className="muted">Use the form above to publish your first peer study session.</p>
                </div>
            )}

            {!loading &&
                user.role === 'tutor' &&
                mySessions.map((s) => (
                    <article key={s._id} className="card stack">
                        <div className="row-between">
                            <span className="badge">{s.level}</span>
                            <span className="seat-tag open">
                                {s.bookedSeats}/{s.maxSeats} booked
                            </span>
                        </div>
                        <h3>{s.title}</h3>
                        <p className="muted small">
                            {s.subject} • {new Date(s.scheduledAt).toLocaleString()}
                        </p>
                        <button
                            type="button"
                            className="btn danger"
                            onClick={() => handleDeleteSession(s._id)}
                        >
                            Delete Session
                        </button>
                    </article>
                ))}
        </section>
    );
}
