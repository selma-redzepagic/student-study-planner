import {useParams} from "react-router-dom";
import {useEffect, useState} from "react";
import api from '../api/axios';

interface Assignment {
    id: number;
    title: string;
    description: string;
    dueDate: string;
    completed: boolean;
}

export default function Assignments() {
    const { courseId } = useParams<{ courseId: string }>();
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchAssignments();
    }, [courseId]);

    const fetchAssignments = async () => {
        try {
            const response = await api.get<Assignment[]>(`/assignments/course/${courseId}`);
            setAssignments(response.data);
        } catch {
            setError('Failed to load assignments');
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            await api.post(`/assignments/course/${courseId}`, { title, description, dueDate });
            setTitle('');
            setDescription('');
            setDueDate('');
            fetchAssignments();
        } catch {
            setError('Failed to create assignment');
        }
    };

    const handleToggleComplete = async (assignment: Assignment) => {
        try {
            await api.put(`/assignments/${assignment.id}`, {
                ...assignment,
                completed: !assignment.completed,
            });
            fetchAssignments();
        } catch {
            setError('Failed to update assignment');
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await api.delete(`/assignments/${id}`);
            fetchAssignments();
        } catch {
            setError('Failed to delete assignment');
        }
    };

    return (
        <div>
            <h1>Assignments</h1>

            <div className="card">
                <form onSubmit={handleCreate} className="form-row">
                    <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    <input type="text" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
                    <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                    <button type="submit">Add Assignment</button>
                </form>

                {error && <p className="error-text">{error}</p>}

                <ul className="item-list">
                    {assignments.map((a) => (
                        <li key={a.id} className="item-row">
                        <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                            <input type="checkbox" checked={a.completed} onChange={() => handleToggleComplete(a)} />
                            <span style={{ textDecoration: a.completed ? 'line-through' : 'none', color: a.completed ? 'var(--slate)' : 'var(--ink)' }}>
                                <strong>{a.title}</strong> — {a.description}
                            </span>
                        </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                            <span className="mono" style={{ color: 'var(--slate)', fontSize: '0.85rem' }}>{a.dueDate}</span>
                            <button className="danger" onClick={() => handleDelete(a.id)}>Delete</button>
                        </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );

}