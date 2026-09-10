import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

interface Exam {
    id: number;
    title: string;
    topic: string;
    examDate: string;
}

interface Assignment {
    id: number;
    title: string;
    dueDate: string;
}

interface StudySession {
    id: number;
    subject: string;
    startTime: string;
    endTime: string;
}

interface DashboardSummary {
    upcomingExams: Exam[];
    assignmentsDueThisWeek: Assignment[];
    todaysSessions: StudySession[];
    overallAverageGrade: number | null;
}

interface AttendancePrompt {
    courseId: number;
    courseName: string;
    type: string;
    date: string;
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

function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export default function Dashboard() {
    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [pendingPrompts, setPendingPrompts] = useState<AttendancePrompt[]>([]);

    useEffect(() => {
        api.get<DashboardSummary>('/dashboard/summary').then((res) => setSummary(res.data));
        api.get<AttendancePrompt[]>('/attendance/pending').then((res) => setPendingPrompts(res.data));
    }, []);

    const handleAnswerPrompt = async (prompt: AttendancePrompt, wasAttended: boolean) => {
        await api.post(`/attendance/course/${prompt.courseId}/records`, {
            type: prompt.type,
            date: prompt.date,
            attended: wasAttended,
        });
        api.get<AttendancePrompt[]>('/attendance/pending').then((res) => setPendingPrompts(res.data));
    };

    const [attendanceWarnings, setAttendanceWarnings] = useState<AttendanceStatus[]>([]);

    useEffect(() => {
        api.get<DashboardSummary>('/dashboard/summary').then((res) => setSummary(res.data));
        api.get<AttendancePrompt[]>('/attendance/pending').then((res) => setPendingPrompts(res.data));
        api.get<AttendanceStatus[]>('/attendance/summary').then((res) => {
            const risky = res.data.filter(s =>
                s.lectureStatus === 'AT_RISK' || s.lectureStatus === 'FAILED' ||
                s.tutorialStatus === 'AT_RISK' || s.tutorialStatus === 'FAILED' ||
                s.labStatus === 'AT_RISK' || s.labStatus === 'FAILED'
            );
            setAttendanceWarnings(risky);
        });
    }, []);

    if (!summary) return <p>Loading...</p>;

    return (
        <div>
            <h1>Dashboard</h1>
            <p style={{ color: 'var(--slate)', marginBottom: 'var(--space-6)' }}>
                Here's what's ahead.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-5)' }}>
                <div className="card">
                    <h2>Upcoming Exams</h2>
                    {summary.upcomingExams.length === 0 ? (
                        <p style={{ color: 'var(--slate)' }}>Nothing on the calendar yet.</p>
                    ) : (
                        <ul className="item-list">
                            {summary.upcomingExams.map((exam) => (
                                <li key={exam.id} className="item-row">
                                    <span><strong>{exam.title}</strong> — {exam.topic}</span>
                                    <span className="mono">{exam.examDate}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="card">
                    <h2>Due This Week</h2>
                    {summary.assignmentsDueThisWeek.length === 0 ? (
                        <p style={{ color: 'var(--slate)' }}>Nothing due this week.</p>
                    ) : (
                        <ul className="item-list">
                            {summary.assignmentsDueThisWeek.map((a) => (
                                <li key={a.id} className="item-row">
                                    <span>{a.title}</span>
                                    <span className="mono">{a.dueDate}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {attendanceWarnings.length > 0 && (
                    <div className="card" style={{ borderLeft: '4px solid var(--attention)', gridColumn: 'span 2' }}>
                        <h2>Attendance Warnings</h2>
                        <ul className="item-list">
                            {attendanceWarnings.map((s) => (
                                <li key={s.courseId} className="item-row">
                                    <span>{s.courseName}</span>
                                    <span style={{ display: 'flex', gap: 'var(--space-3)' }}>
                        {s.lectureStatus !== 'OK' && s.lectureStatus !== 'NO_POLICY' && (
                            <span style={{ color: s.lectureStatus === 'FAILED' ? 'var(--attention)' : 'var(--due)', fontSize: '0.8rem' }}>
                                Lecture: {s.lectureStatus.replace('_', ' ')}
                            </span>
                        )}
                                        {s.tutorialStatus !== 'OK' && s.tutorialStatus !== 'NO_POLICY' && (
                                            <span style={{ color: s.tutorialStatus === 'FAILED' ? 'var(--attention)' : 'var(--due)', fontSize: '0.8rem' }}>
                                Tutorial: {s.tutorialStatus.replace('_', ' ')}
                            </span>
                                        )}
                                        {s.labStatus !== 'OK' && s.labStatus !== 'NO_POLICY' && (
                                            <span style={{ color: s.labStatus === 'FAILED' ? 'var(--attention)' : 'var(--due)', fontSize: '0.8rem' }}>
                                Lab: {s.labStatus.replace('_', ' ')}
                            </span>
                                        )}
                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="card">
                    <h2>Today's Study Sessions</h2>
                    {summary.todaysSessions.length === 0 ? (
                        <p style={{ color: 'var(--slate)' }}>
                            No sessions scheduled today. <Link to="/study-sessions">Plan one</Link>.
                        </p>
                    ) : (
                        <ul className="item-list">
                            {summary.todaysSessions.map((s) => (
                                <li key={s.id} className="item-row">
                                    <span>{s.subject}</span>
                                    <span className="mono">{formatTime(s.startTime)} – {formatTime(s.endTime)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="card">
                    <h2>Overall Average</h2>
                    {summary.overallAverageGrade !== null ? (
                        <p style={{ fontSize: '2rem', fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>
                            {summary.overallAverageGrade.toFixed(1)}
                        </p>
                    ) : (
                        <p style={{ color: 'var(--slate)' }}>No grades recorded yet.</p>
                    )}
                </div>

                {pendingPrompts.length > 0 && (
                    <div className="card" style={{ borderLeft: '4px solid var(--due)', gridColumn: 'span 2' }}>
                        <h2>Pending Attendance</h2>
                        <ul className="item-list">
                            {pendingPrompts.map((p, i) => (
                                <li key={i} className="item-row">
                    <span>
                        {p.courseName} — {p.type.charAt(0) + p.type.slice(1).toLowerCase()}{' '}
                        <span className="mono" style={{ color: 'var(--slate)' }}>({p.date})</span>
                    </span>
                                    <span style={{ display: 'flex', gap: 'var(--space-2)' }}>
                        <button onClick={() => handleAnswerPrompt(p, true)}>Attended</button>
                        <button className="secondary" onClick={() => handleAnswerPrompt(p, false)}>Missed</button>
                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}
