import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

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
    courseId: number;
    completed: boolean;
}

interface TimelineItem {
    date: string;
    type: 'exam' | 'assignment';
    title: string;
    courseName: string;
    courseId: number;
    completed?: boolean;
}

export default function Semester() {
    const [items, setItems] = useState<TimelineItem[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        Promise.all([
            api.get<Exam[]>('/exam'),
            api.get<Assignment[]>('/assignments'),
        ]).then(([examsRes, assignmentsRes]) => {
            const examItems: TimelineItem[] = examsRes.data.map((e) => ({
                date: e.examDate,
                type: 'exam',
                title: e.title,
                courseName: e.courseName,
                courseId: e.courseId,
            }));

            const assignmentItems: TimelineItem[] = assignmentsRes.data.map((a) => ({
                date: a.dueDate,
                type: 'assignment',
                title: a.title,
                courseName: a.courseName,
                courseId: a.courseId,
                completed: a.completed,
            }));

            const combined = [...examItems, ...assignmentItems].sort(
                (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
            );

            setItems(combined);
        });
    }, []);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = items.filter((i) => new Date(i.date) >= today);
    const past = items.filter((i) => new Date(i.date) < today);

    const handleClick = (item: TimelineItem) => {
        navigate(`/courses/${item.courseId}/${item.type === 'exam' ? 'exams' : 'assignments'}`);
    };

    const renderItem = (item: TimelineItem, i: number) => (
        <li
            key={i}
            className="item-row"
            onClick={() => handleClick(item)}
            style={{
                cursor: 'pointer',
                borderLeftColor: item.type === 'exam' ? 'var(--attention)' : (item.completed ? 'var(--success)' : 'var(--due)'),
            }}
        >
            <span style={{ textDecoration: item.completed ? 'line-through' : 'none', opacity: item.completed ? 0.7 : 1 }}>
                <strong>{item.courseName}</strong> — {item.type === 'exam' ? 'Exam: ' : 'Due: '}{item.title}
            </span>
            <span className="mono" style={{ color: 'var(--slate)' }}>{item.date}</span>
        </li>
    );

    return (
        <div>
            <h1>Semester Overview</h1>
            <p style={{ color: 'var(--slate)', marginBottom: 'var(--space-6)' }}>
                Every exam and assignment across all your courses, in order.
            </p>

            <div className="card">
                <h2>Upcoming</h2>
                {upcoming.length === 0 ? (
                    <p style={{ color: 'var(--slate)' }}>Nothing upcoming.</p>
                ) : (
                    <ul className="item-list">{upcoming.map(renderItem)}</ul>
                )}
            </div>

            {past.length > 0 && (
                <div className="card">
                    <h2>Past</h2>
                    <ul className="item-list">{past.slice().reverse().map(renderItem)}</ul>
                </div>
            )}
        </div>
    );
}