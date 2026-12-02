import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useNavigate } from "react-router-dom";

interface StudySession {
    id: number;
    subject: string;
    startTime: string;
    endTime: string;
}

interface CourseSchedule {
    id: number;
    label: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
}

interface Course {
    id: number;
    name: string;
}

interface Exam {
    id: number;
    title: string;
    examDate: string;
    courseName: string;
    courseId: number;
}

interface Assignment {
    id: number;
    title: string;
    dueDate: string;
    courseName: string;
    completed: boolean;
    courseId: number;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_NAMES = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
const START_HOUR = 7;
const END_HOUR = 22;

function getWeekStart(date: Date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return d;
}

export default function Schedule() {
    const navigate = useNavigate();
    const [sessions, setSessions] = useState<StudySession[]>([]);
    const [classTimes, setClassTimes] = useState<CourseSchedule[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [weekStart, setWeekStart] = useState(getWeekStart(new Date()));

    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [label, setLabel] = useState('');
    const [dayOfWeek, setDayOfWeek] = useState('MONDAY');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [error, setError] = useState('');
    const [classType, setClassType] = useState('LECTURE');

    useEffect(() => {
        api.get<StudySession[]>('/study-session').then((res) => setSessions(res.data));
        fetchClassTimes();
        api.get<Course[]>('/courses').then((res) => setCourses(res.data));
    }, []);

    const fetchClassTimes = () => {
        api.get<CourseSchedule[]>('/course-schedule').then((res) => setClassTimes(res.data));
    };

    const handleCreateClassTime = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!selectedCourseId) {
            setError('Please select a course');
            return;
        }

        try {
            await api.post(`/course-schedule/course/${selectedCourseId}`, {
                label,
                type: classType,
                dayOfWeek,
                startTime: `${startTime}:00`,
                endTime: `${endTime}:00`,
            });
            setLabel('');
            setStartTime('');
            setEndTime('');
            fetchClassTimes();
        } catch {
            setError('Failed to add class time');
        }
    };

    const [exams, setExams] = useState<Exam[]>([]);
    const [assignments, setAssignments] = useState<Assignment[]>([]);

    useEffect(() => {
        api.get<StudySession[]>('/study-session').then((res) => setSessions(res.data));
        fetchClassTimes();
        api.get<Course[]>('/courses').then((res) => setCourses(res.data));
        api.get<Exam[]>('/exam').then((res) => setExams(res.data));
        api.get<Assignment[]>('/assignments').then((res) => setAssignments(res.data));
    }, []);

    const handleDeleteSession = async (id: number) => {
        await api.delete(`/study-session/${id}`);
        api.get<StudySession[]>('/study-session').then((res) => setSessions(res.data));
    };

    const handleDeleteClassTime = async (id: number) => {
        await api.delete(`/course-schedule/${id}`);
        fetchClassTimes();
    };

    const weekDates = DAYS.map((_, i) => {
        const d = new Date(weekStart);
        d.setDate(d.getDate() + i);
        return d;
    });

    const sessionsForDay = (date: Date) =>
        sessions.filter((s) => {
            const start = new Date(s.startTime);
            return start.toDateString() === date.toDateString();
        });

    const examsForDay = (date: Date) =>
        exams.filter((e) => new Date(e.examDate).toDateString() === date.toDateString());

    const assignmentsForDay = (date: Date) =>
        assignments.filter((a) => new Date(a.dueDate).toDateString() === date.toDateString());

    const classTimesForDay = (dayIndex: number) =>
        classTimes.filter((c) => c.dayOfWeek === DAY_NAMES[dayIndex]);

    const positionStyle = (session: StudySession) => {
        const start = new Date(session.startTime);
        const end = new Date(session.endTime);
        const startMinutes = (start.getHours() - START_HOUR) * 60 + start.getMinutes();
        const durationMinutes = (end.getTime() - start.getTime()) / 60000;
        const hourHeight = 48;

        return {
            top: `${(startMinutes / 60) * hourHeight}px`,
            height: `${(durationMinutes / 60) * hourHeight}px`,
        };
    };

    const classPositionStyle = (classTime: CourseSchedule) => {
        const [startH, startM] = classTime.startTime.split(':').map(Number);
        const [endH, endM] = classTime.endTime.split(':').map(Number);
        const startMinutes = (startH - START_HOUR) * 60 + startM;
        const durationMinutes = (endH * 60 + endM) - (startH * 60 + startM);
        const hourHeight = 48;

        return {
            top: `${(startMinutes / 60) * hourHeight}px`,
            height: `${(durationMinutes / 60) * hourHeight}px`,
        };
    };

    const changeWeek = (offset: number) => {
        const d = new Date(weekStart);
        d.setDate(d.getDate() + offset * 7);
        setWeekStart(d);
    };

    const hours = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);

    return (
        <div>
            <h1>Schedule</h1>

            <div className="card">
                <h2>Add Class Time</h2>
                <form onSubmit={handleCreateClassTime} className="form-row">
                    <select value={selectedCourseId} onChange={(e) => setSelectedCourseId(e.target.value)} required>
                        <option value="">Select course</option>
                        {courses.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                    <select value={classType} onChange={(e) => setClassType(e.target.value)}>
                        <option value="LECTURE">Lecture</option>
                        <option value="TUTORIAL">Tutorial</option>
                        <option value="LAB">Lab</option>
                    </select>
                    <input
                        type="text"
                        placeholder="Label (e.g. Lecture)"
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        required
                    />
                    <select value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)}>
                        {DAY_NAMES.map((day) => (
                            <option key={day} value={day}>{day.charAt(0) + day.slice(1).toLowerCase()}</option>
                        ))}
                    </select>
                    <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
                    <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
                    <button type="submit">Add</button>
                </form>
                {error && <p className="error-text">{error}</p>}
            </div>

            <div className="form-row">
                <button className="secondary" onClick={() => changeWeek(-1)}>← Previous</button>
                <span className="mono">
                {weekStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} –{' '}
                    {weekDates[6].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
                <button className="secondary" onClick={() => changeWeek(1)}>Next →</button>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '50px repeat(7, 1fr)' }}>
                    <div />
                    {DAYS.map((day, i) => (
                        <div
                            key={day}
                            style={{
                                textAlign: 'center',
                                padding: 'var(--space-2)',
                                borderBottom: '1px solid var(--border)',
                                borderLeft: '1px solid var(--border)',
                                fontWeight: 600,
                                fontSize: '0.85rem',
                            }}
                        >
                            {day} <span className="mono" style={{ color: 'var(--slate)', fontWeight: 400 }}>{weekDates[i].getDate()}</span>
                        </div>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '50px repeat(7, 1fr)' }}>
                    <div />
                    {weekDates.map((date, i) => (
                        <div
                            key={i}
                            style={{
                                borderLeft: '1px solid var(--border)',
                                borderBottom: '1px solid var(--border)',
                                padding: '4px',
                                minHeight: '24px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '2px',
                            }}
                        >
                            {examsForDay(date).map((exam) => (
                                <span
                                    key={`exam-${exam.id}`}
                                    onClick={() => navigate(`/courses/${exam.courseId}/exams`)}
                                    style={{
                                        background: 'var(--attention)',
                                        color: 'white',
                                        fontSize: '0.7rem',
                                        padding: '1px 4px',
                                        borderRadius: '3px',
                                        cursor: 'pointer',
                                    }}
                                >
                                    {exam.courseName}: {exam.title}
                                </span>
                            ))}
                            {assignmentsForDay(date).map((a) => (
                                <span
                                    key={`assignment-${a.id}`}
                                    onClick={() => navigate(`/courses/${a.courseId}/assignments`)}
                                    style={{
                                        background: a.completed ? 'var(--success)' : 'var(--due)',
                                        color: 'white',
                                        fontSize: '0.7rem',
                                        padding: '1px 4px',
                                        borderRadius: '3px',
                                        textDecoration: a.completed ? 'line-through' : 'none',
                                        opacity: a.completed ? 0.7 : 1,
                                    }}
                                >
                                    {a.completed ? '✓ ' : ''}{a.courseName}: {a.title}
                                </span>
                            ))}
                        </div>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '50px repeat(7, 1fr)', position: 'relative' }}>
                    <div>
                        {hours.map((h) => (
                            <div
                                key={h}
                                className="mono"
                                style={{ height: '48px', fontSize: '0.75rem', color: 'var(--slate)', textAlign: 'right', paddingRight: 'var(--space-2)' }}
                            >
                                {h}:00
                            </div>
                        ))}
                    </div>

                    {weekDates.map((date, i) => (
                        <div
                            key={i}
                            style={{
                                position: 'relative',
                                borderLeft: '1px solid var(--border)',
                                height: `${(END_HOUR - START_HOUR) * 48}px`,
                            }}
                        >
                            {hours.map((h) => (
                                <div key={h} style={{ height: '48px', borderBottom: '1px solid var(--border)' }} />
                            ))}

                            {sessionsForDay(date).map((session) => (
                                <div
                                    key={session.id}
                                    style={{
                                        position: 'absolute',
                                        left: '2px',
                                        right: '2px',
                                        ...positionStyle(session),
                                        background: 'var(--accent)',
                                        color: 'white',
                                        borderRadius: '4px',
                                        padding: '2px 6px',
                                        fontSize: '0.75rem',
                                        overflow: 'hidden',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                    }}
                                >
                                    <span>{session.subject}</span>
                                    <span onClick={() => handleDeleteSession(session.id)} style={{ cursor: 'pointer', fontWeight: 700 }}>×</span>
                                </div>
                            ))}

                            {classTimesForDay(i).map((classTime) => (
                                <div
                                    key={`class-${classTime.id}`}
                                    style={{
                                        position: 'absolute',
                                        left: '2px',
                                        right: '2px',
                                        ...classPositionStyle(classTime),
                                        background: 'var(--success)',
                                        color: 'white',
                                        borderRadius: '4px',
                                        padding: '2px 6px',
                                        fontSize: '0.75rem',
                                        overflow: 'hidden',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                    }}
                                >
                                    <span>{classTime.label}</span>
                                    <span onClick={() => handleDeleteClassTime(classTime.id)} style={{ cursor: 'pointer', fontWeight: 700 }}>×</span>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}