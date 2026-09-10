import { useEffect, useState } from 'react';
import api from '../api/axios';

interface Course {
    id: number;
    name: string;
}

interface AttendancePolicy {
    lectureThreshold: number;
    tutorialThreshold: number;
    labThreshold: number;
}

interface AttendanceRecord {
    id: number;
    type: string;
    date: string;
    attended: boolean;
}

interface AttendanceStatus {
    courseId: number;
    courseName: string;
    lecturePercent: number | null;
    lectureStatus: string;
    tutorialPercent: number | null;
    tutorialStatus: string;
    labPercent: number | null;
    labStatus: string;
}

interface AttendancePrompt {
    courseId: number;
    courseName: string;
    type: string;
    date: string;
}

function statusColor(status: string) {
    if (status === 'FAILED') return 'var(--attention)';
    if (status === 'AT_RISK') return 'var(--due)';
    return 'var(--success)';
}

export default function Attendance() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [policy, setPolicy] = useState<AttendancePolicy | null>(null);
    const [records, setRecords] = useState<AttendanceRecord[]>([]);
    const [status, setStatus] = useState<AttendanceStatus | null>(null);
    const [error, setError] = useState('');

    const [lectureThreshold, setLectureThreshold] = useState('70');
    const [tutorialThreshold, setTutorialThreshold] = useState('80');
    const [labThreshold, setLabThreshold] = useState('75');

    const [recordType, setRecordType] = useState('LECTURE');
    const [recordDate, setRecordDate] = useState('');
    const [attended, setAttended] = useState(true);
    const [pendingPrompts, setPendingPrompts] = useState<AttendancePrompt[]>([]);

    useEffect(() => {
        api.get<Course[]>('/courses').then((res) => setCourses(res.data));
        fetchPending();
    }, []);

    const fetchPending = () => {
        api.get<AttendancePrompt[]>('/attendance/pending').then((res) => setPendingPrompts(res.data));
    };

    useEffect(() => {
        if (selectedCourseId) {
            fetchAll();
        }
    }, [selectedCourseId]);

    const fetchAll = () => {
        api.get(`/attendance/course/${selectedCourseId}/policy`).then((res) => setPolicy(res.data));
        api.get<AttendanceRecord[]>(`/attendance/course/${selectedCourseId}/records`).then((res) => setRecords(res.data));
        api.get<AttendanceStatus>(`/attendance/course/${selectedCourseId}/status`).then((res) => setStatus(res.data));
    };

    const handleSetPolicy = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await api.post(`/attendance/course/${selectedCourseId}/policy`, {
                lectureThreshold: parseFloat(lectureThreshold),
                tutorialThreshold: parseFloat(tutorialThreshold),
                labThreshold: parseFloat(labThreshold),
            });
            fetchAll();
        } catch {
            setError('Failed to save policy');
        }
    };

    const handleAddRecord = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await api.post(`/attendance/course/${selectedCourseId}/records`, {
                type: recordType,
                date: recordDate,
                attended,
            });
            setRecordDate('');
            fetchAll();
        } catch {
            setError('Failed to add record');
        }
    };

    const handleDeleteRecord = async (id: number) => {
        await api.delete(`/attendance/records/${id}`);
        fetchAll();
    };

    const handleAnswerPrompt = async (prompt: AttendancePrompt, wasAttended: boolean) => {
        await api.post(`/attendance/course/${prompt.courseId}/records`, {
            type: prompt.type,
            date: prompt.date,
            attended: wasAttended,
        });
        fetchPending();
        if (String(prompt.courseId) === selectedCourseId) {
            fetchAll();
        }
    };

    return (
        <div>
            <h1>Attendance</h1>

            <div className="card">
                <h2>Select Course</h2>
                <select value={selectedCourseId} onChange={(e) => setSelectedCourseId(e.target.value)}>
                    <option value="">Select course</option>
                    {courses.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
            </div>

            {selectedCourseId && (
                <>
                    <div className="card">
                        <h2>Attendance Policy</h2>
                        <form onSubmit={handleSetPolicy} className="form-row">
                            <label>
                                Lecture %:
                                <input type="number" value={lectureThreshold} onChange={(e) => setLectureThreshold(e.target.value)} required />
                            </label>
                            <label>
                                Tutorial %:
                                <input type="number" value={tutorialThreshold} onChange={(e) => setTutorialThreshold(e.target.value)} required />
                            </label>
                            <label>
                                Lab %:
                                <input type="number" value={labThreshold} onChange={(e) => setLabThreshold(e.target.value)} required />
                            </label>
                            <button type="submit">Save Policy</button>
                        </form>
                        {policy && (
                            <p style={{ color: 'var(--slate)', fontSize: '0.85rem' }}>
                                Current: Lecture {policy.lectureThreshold}% · Tutorial {policy.tutorialThreshold}% · Lab {policy.labThreshold}%
                            </p>
                        )}
                    </div>

                    {status && status.lectureStatus !== 'NO_POLICY' && (
                        <div className="card">
                            <h2>Status</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-4)' }}>
                                {[
                                    { label: 'Lecture', percent: status.lecturePercent, s: status.lectureStatus },
                                    { label: 'Tutorial', percent: status.tutorialPercent, s: status.tutorialStatus },
                                    { label: 'Lab', percent: status.labPercent, s: status.labStatus },
                                ].map((row) => (
                                    <div key={row.label}>
                                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--slate)' }}>{row.label}</p>
                                        <p className="mono" style={{ margin: 0, fontSize: '1.5rem', color: statusColor(row.s) }}>
                                            {row.percent !== null ? `${row.percent.toFixed(0)}%` : '—'}
                                        </p>
                                        <p style={{ margin: 0, fontSize: '0.75rem', color: statusColor(row.s) }}>{row.s.replace('_', ' ')}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {pendingPrompts.length > 0 && (
                        <div className="card" style={{ borderLeft: '4px solid var(--due)' }}>
                            <h2>Pending Attendance</h2>
                            <ul className="item-list">
                                {pendingPrompts.map((p, i) => (
                                    <li key={i} className="item-row">
                                        <span>{p.courseName} — {p.type.charAt(0) + p.type.slice(1).toLowerCase()} <span className="mono" style={{ color: 'var(--slate)' }}>({p.date})</span></span>
                                        <span style={{ display: 'flex', gap: 'var(--space-2)' }}>
                        <button onClick={() => handleAnswerPrompt(p, true)}>Attended</button>
                        <button className="secondary" onClick={() => handleAnswerPrompt(p, false)}>Missed</button>
                    </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="card">
                        <h2>Log Attendance</h2>
                        <form onSubmit={handleAddRecord} className="form-row">
                            <select value={recordType} onChange={(e) => setRecordType(e.target.value)}>
                                <option value="LECTURE">Lecture</option>
                                <option value="TUTORIAL">Tutorial</option>
                                <option value="LAB">Lab</option>
                            </select>
                            <input type="date" value={recordDate} onChange={(e) => setRecordDate(e.target.value)} required />
                            <label>
                                <input type="checkbox" checked={attended} onChange={(e) => setAttended(e.target.checked)} /> Attended
                            </label>
                            <button type="submit">Log</button>
                        </form>

                        {error && <p className="error-text">{error}</p>}

                        <ul className="item-list">
                            {records.map((r) => (
                                <li key={r.id} className="item-row">
                                    <span>{r.type} — {r.attended ? 'Attended' : 'Missed'}</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                                        <span className="mono">{r.date}</span>
                                        <button className="danger" onClick={() => handleDeleteRecord(r.id)}>Delete</button>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </>
            )}
        </div>
    );
}
