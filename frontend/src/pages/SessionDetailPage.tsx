import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import type { StudySession, User } from '../types';


interface SessionDetailPageProps {
    sessionId: string;
    token: string | null;
    user: User | null;
    onBack: () => void;
    onBooked: () => void;
    onNeedLogin: () => void;
}

export function SessionDetailPage({
    sessionId,
    token,
    user,
    onBack,
    onBooked,
    onNeedLogin,
}: SessionDetailPageProps) {
    const [session, setSession] = useState<StudySession | null>(null);
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError('');

        apiRequest<StudySession>(`/sessions/${sessionId}`)
            .then((data) => {
                if (active) setSession(data);
            })
            .catch((err: any) => {
                if (active) setError(err.message || 'Could not load session details');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [sessionId]);

    async function handleBook() {
        if (!token || !user) {
            onNeedLogin();
            return;
        }
        setBookingLoading(true);
        setError('');
        setSuccess('');

        try {
            await apiRequest(`/bookings/session/${sessionId}`, { method: 'POST' }, token);
            setSuccess('Seat booked! Redirecting to your dashboard...');
            setTimeout(() => onBooked(), 900);
        } catch (err: any) {
            setError(err.message || 'Could not book seat');
        } finally {
            setBookingLoading(false);
        }
    }

    return (
        <section className="stack">
            <button type="button" className="btn secondary" onClick={onBack}>
                ← Back to Sessions
            </button>

            {loading && <div className="card state-box">Loading session details...</div>}

            {!loading && error && !session && <div className="alert error">{error}</div>}

            {!loading && session && (
                <article className="card stack">
                    <div className="row-between">
                        <span className="badge">{session.level}</span>
                        <span className="seat-tag open">
                            {session.bookedSeats} / {session.maxSeats} seats booked
                        </span>
                    </div>

                    <h2>{session.title}</h2>
                    <p className="subject-line">Subject: {session.subject}</p>
                    <p className="muted">
                        When: {new Date(session.scheduledAt).toLocaleString()}
                    </p>
                    <p>{session.description}</p>

                    {error && <div className="alert error">{error}</div>}
                    {success && <div className="alert success">{success}</div>}

                    {!user && (
                        <button type="button" className="btn primary" onClick={onNeedLogin}>
                            Sign In as Learner to Book Seat
                        </button>
                    )}

                    {user?.role === 'learner' && (
                        <button
                            type="button"
                            className="btn primary"
                            disabled={bookingLoading || session.bookedSeats >= session.maxSeats}
                            onClick={handleBook}
                        >
                            {bookingLoading
                                ? 'Booking Seat...'
                                : session.bookedSeats >= session.maxSeats
                                    ? 'Session Full'
                                    : 'Book My Seat'}
                        </button>
                    )}

                    {user?.role === 'tutor' && (
                        <p className="muted small">
                            Signed in as a tutor. Switch to a learner account to reserve seats.
                        </p>
                    )}
                </article>
            )}
        </section>
    );
}
