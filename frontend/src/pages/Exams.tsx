import {useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from '../api/axios';

interface Exam {
    id: number;
    title: string;
    topic: string;
    examDate: string;
}

export default function Exams() {
    const { courseId } = useParams<{ courseId: string }>();
    const [exams, setExams] = useState<Exam[]>([]);
    const [title, setTitle] = useState('');
    const [topic, setTopic] = useState('');
    const [examDate, setExamDate] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchExams()
    }, [courseId]);

    const fetchExams = async () => {
        try {
            const response = await api.get<Exam[]>(`/exam/course/${courseId}`);
            setExams(response.data);
        } catch {
            setError('Failed to load exams');
        }
    };

    const handleCreate= async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            await api.post(`/exam/course/${courseId}`, { title, topic, examDate });
            setTitle('');
            setTopic('');
            setExamDate('');
            fetchExams();
        } catch {
            setError('Failed to create exam');
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await api.delete(`/exam/${id}`);
            fetchExams();
        } catch {
            setError('Failed to delete exam');
        }
    };

    return (
        <div>
            <h1>Exams</h1>

            <div className="card">
                <form onSubmit={handleCreate} className="form-row">
                    <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    <input type="text" placeholder="Topic" value={topic} onChange={(e) => setTopic(e.target.value)} />
                    <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} required />
                    <button type="submit">Add Exam</button>
                </form>

                {error && <p className="error-text">{error}</p>}

                <ul className="item-list">
                    {exams.map((exam) => (
                        <li key={exam.id} className="item-row">
                            <span><strong>{exam.title}</strong> — {exam.topic}</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                            <span className="mono" style={{ color: 'var(--slate)', fontSize: '0.85rem' }}>{exam.examDate}</span>
                            <button className="danger" onClick={() => handleDelete(exam.id)}>Delete</button>
                        </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}