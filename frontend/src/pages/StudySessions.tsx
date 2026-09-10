import { useState, useEffect } from 'react';
import api from '../api/axios';

interface StudySession {
    id: number;
    subject: string;
    startTime: string;
    endTime: string;
    notes: string;
}

export default function StudySessions() {
    const [sessions, setSessions] = useState<StudySession[]>([]);
    const [subject, setSubject] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [notes, setNotes] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchSessions();
    }, []);

    const fetchSessions = async () => {
        try {
            const response = await api.get<StudySession[]>('/study-session');
            setSessions(response.data);
        } catch {
            setError('Failed to load study sessions');
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            await api.post('/study-session', { subject, startTime, endTime, notes });
            setSubject('');
            setStartTime('');
            setEndTime('');
            setNotes('');
            fetchSessions();
        } catch (err: any) {
            const message = err.response?.data?.message || 'Failed to create study session';
            setError(message);
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await api.delete(`/study-session/${id}`);
            fetchSessions();
        } catch {
            setError('Failed to delete study session');
        }
    };

    function formatDateTime(iso: string) {
        const date = new Date(iso);
        return date.toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    }

    return (
        <div>
            <h1>Study Sessions</h1>

            <form onSubmit={handleCreate}>
                <input
                    type="text"
                    placeholder="Subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                />
                <label>
                    Start:
                    <input
                        type="datetime-local"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        required
                    />
                </label>
                <label>
                    End:
                    <input
                        type="datetime-local"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        required
                    />
                </label>
                <input
                    type="text"
                    placeholder="Notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                />
                <button type="submit">Add Session</button>
            </form>

            {error && <p style={{ color: 'red' }}>{error}</p>}

            <ul className="item-list">
                {sessions.map((session) => (
                    <li key={session.id} className="item-row">
            <span>
                <strong>{session.subject}</strong>{' '}
                <span className="mono">{formatDateTime(session.startTime)} – {formatDateTime(session.endTime)}</span>
                {session.notes && <> ({session.notes})</>}
            </span>
                        <button className="danger" onClick={() => handleDelete(session.id)}>Delete</button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
