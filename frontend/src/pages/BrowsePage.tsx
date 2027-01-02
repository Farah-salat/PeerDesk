import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import type { AcademicLevel, PaginatedSessions, StudySession } from '../types';


interface BrowsePageProps {
    onSelectSession: (sessionId: string) => void;
}

export function BrowsePage({ onSelectSession }: BrowsePageProps) {
    const [sessions, setSessions] = useState<StudySession[]>([]);
    const [subject, setSubject] = useState('');
    const [level, setLevel] = useState<AcademicLevel | ''>('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        async function loadSessions() {
            setLoading(true);
            setError('');
            try {
                const params = new URLSearchParams();
                if (subject.trim()) params.set('subject', subject.trim());
                if (level) params.set('level', level);
                params.set('page', String(page));
                params.set('limit', '6');

                const data = await apiRequest<PaginatedSessions>(`/sessions?${params.toString()}`);
                if (active) {
                    setSessions(data.items);
                    setTotalPages(data.meta.totalPages);
                }
            } catch (err: any) {
                if (active) setError(err.message || 'Failed to load study sessions');
            } finally {
                if (active) setLoading(false);
            }
        }

        loadSessions();
        return () => {
            active = false;
        };
    }, [subject, level, page]);

    return (
        <section className="stack">
            <div className="card">
                <h2>Explore Study Sessions</h2>
                <div className="filters">
                    <input
                        type="search"
                        placeholder="Filter by subject (e.g. Math)"
                        value={subject}
                        onChange={(e) => {
                            setSubject(e.target.value);
                            setPage(1);
                        }}
                    />
                    <select
                        value={level}
                        onChange={(e) => {
                            setLevel(e.target.value as AcademicLevel | '');
                            setPage(1);
                        }}
                    >
                        <option value="">All Levels</option>
                        <option value="Certificate">Certificate</option>
                        <option value="Diploma">Diploma</option>
                        <option value="Undergraduate">Undergraduate</option>
                        <option value="Bootcamp">Bootcamp</option>
                    </select>
                </div>
            </div>

            {loading && <div className="card state-box">Loading available study sessions...</div>}

            {!loading && error && (
                <div className="alert error">
                    <p>{error}</p>
                    <button type="button" className="btn secondary" onClick={() => setPage(1)}>
                        Retry
                    </button>
                </div>
            )}

            {!loading && !error && sessions.length === 0 && (
                <div className="card state-box">
                    <h3>No study sessions found</h3>
                    <p className="muted">Try clearing your subject or level filter to see all open sessions.</p>
                </div>
            )}

            {!loading &&
                !error &&
                sessions.map((session) => {
                    const openSeats = session.maxSeats - session.bookedSeats;
                    const tutorName =
                        typeof session.tutorId === 'object' && session.tutorId !== null
                            ? session.tutorId.name
                            : 'Peer Tutor';

                    return (
                        <article key={session._id} className="card session-card">
                            <div className="row-between">
                                <span className="badge">{session.level}</span>
                                <span className={`seat-tag ${openSeats > 0 ? 'open' : 'full'}`}>
                                    {openSeats > 0 ? `${openSeats} seats left` : 'Full'}
                                </span>
                            </div>
                            <h3>{session.title}</h3>
                            <p className="subject-line">{session.subject} • Hosted by {tutorName}</p>
                            <p className="muted small">
                                {new Date(session.scheduledAt).toLocaleString()}
                            </p>
                            <button
                                type="button"
                                className="btn primary"
                                onClick={() => onSelectSession(session._id)}
                            >
                                View Details & Book
                            </button>
                        </article>
                    );
                })}

            {!loading && !error && totalPages > 1 && (
                <div className="pagination">
                    <button
                        type="button"
                        className="btn secondary"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => p - 1)}
                    >
                        Previous
                    </button>
                    <span>
                        Page {page} of {totalPages}
                    </span>
                    <button
                        type="button"
                        className="btn secondary"
                        disabled={page >= totalPages}
                        onClick={() => setPage((p) => p + 1)}
                    >
                        Next
                    </button>
                </div>
            )}
        </section>
    );
}
