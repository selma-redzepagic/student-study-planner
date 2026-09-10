import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';

interface Grade {
    id: number;
    score: number;
    dateRecorded: string;
    categoryName: string;
}

interface GradeCategory {
    id: number;
    name: string;
    percentage: number;
}

export default function Grades() {
    const { courseId } = useParams<{ courseId: string }>();
    const [categories, setCategories] = useState<GradeCategory[]>([]);
    const [grades, setGrades] = useState<Grade[]>([]);
    const [average, setAverage] = useState<number | null>(null);
    const [error, setError] = useState('');

    // Category form state
    const [categoryName, setCategoryName] = useState('');
    const [categoryPercentage, setCategoryPercentage] = useState('');

    // Grade form state
    const [selectedCategoryId, setSelectedCategoryId] = useState('');
    const [score, setScore] = useState('');
    const [dateRecorded, setDateRecorded] = useState('');

    useEffect(() => {
        fetchCategories();
        fetchGrades();
        fetchAverage();
    }, [courseId]);

    const fetchCategories = async () => {
        try {
            const response = await api.get<GradeCategory[]>(`/grade-categories/course/${courseId}`);
            setCategories(response.data);
        } catch {
            setError('Failed to load categories');
        }
    };

    const fetchGrades = async () => {
        try {
            const response = await api.get<Grade[]>(`/grade/course/${courseId}`);
            setGrades(response.data);
        } catch {
            setError('Failed to load grades');
        }
    };

    const fetchAverage = async () => {
        try {
            const response = await api.get(`/courses/${courseId}/average-grade`);
            setAverage(typeof response.data === 'number' ? response.data : null);
        } catch {
            setAverage(null);
        }
    };

    const handleCreateCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            await api.post(`/grade-categories/course/${courseId}`, {
                name: categoryName,
                percentage: parseFloat(categoryPercentage),
            });
            setCategoryName('');
            setCategoryPercentage('');
            fetchCategories();
        } catch {
            setError('Failed to create category');
        }
    };

    const handleDeleteCategory = async (id: number) => {
        try {
            await api.delete(`/grade-categories/${id}`);
            fetchCategories();
            fetchGrades();
            fetchAverage();
        } catch {
            setError('Failed to delete category');
        }
    };

    const handleCreateGrade = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!selectedCategoryId) {
            setError('Please select a category');
            return;
        }

        try {
            await api.post(`/grade/course/${courseId}/category/${selectedCategoryId}`, {
                score: parseFloat(score),
                dateRecorded: dateRecorded || null,
            });
            setScore('');
            setDateRecorded('');
            fetchGrades();
            fetchAverage();
        } catch {
            setError('Failed to create grade');
        }
    };

    const handleDeleteGrade = async (id: number) => {
        try {
            await api.delete(`/grade/${id}`);
            fetchGrades();
            fetchAverage();
        } catch {
            setError('Failed to delete grade');
        }
    };

    const totalPercentage = categories.reduce((sum, c) => sum + c.percentage, 0);

    return (
        <div>
            <h1>Grades</h1>

            {error && <p className="error-text">{error}</p>}

            <div className="card">
                <h2>Grade Categories</h2>
                <p style={{ color: 'var(--slate)', fontSize: '0.85rem', marginBottom: 'var(--space-4)' }}>
                    Total assigned: <span className="mono">{totalPercentage}%</span>
                    {totalPercentage !== 100 && ' (does not need to equal 100%)'}
                </p>

                <form onSubmit={handleCreateCategory} className="form-row">
                    <input type="text" placeholder="Category name (e.g. Midterm)" value={categoryName} onChange={(e) => setCategoryName(e.target.value)} required />
                    <input type="number" step="0.1" placeholder="Percentage" value={categoryPercentage} onChange={(e) => setCategoryPercentage(e.target.value)} required />
                    <button type="submit">Add Category</button>
                </form>

                <ul className="item-list">
                    {categories.map((cat) => (
                        <li key={cat.id} className="item-row">
                            <span>{cat.name}</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                            <span className="mono">{cat.percentage}%</span>
                            <button className="danger" onClick={() => handleDeleteCategory(cat.id)}>Delete</button>
                        </span>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="card">
                <h2>Grades</h2>
                {average !== null && (
                    <p style={{ fontSize: '1.5rem', fontFamily: 'var(--font-mono)', color: 'var(--accent)', marginBottom: 'var(--space-4)' }}>
                        {average.toFixed(2)}
                    </p>
                )}

                <form onSubmit={handleCreateGrade} className="form-row">
                    <select value={selectedCategoryId} onChange={(e) => setSelectedCategoryId(e.target.value)} required>
                        <option value="">Select category</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>{cat.name} ({cat.percentage}%)</option>
                        ))}
                    </select>
                    <input type="number" step="0.1" placeholder="Score" value={score} onChange={(e) => setScore(e.target.value)} required />
                    <input type="date" value={dateRecorded} onChange={(e) => setDateRecorded(e.target.value)} />
                    <button type="submit">Add Grade</button>
                </form>

                <ul className="item-list">
                    {grades.map((grade) => (
                        <li key={grade.id} className="item-row">
                            <span><strong>{grade.categoryName}</strong></span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                            <span className="mono">{grade.score}</span>
                            <button className="danger" onClick={() => handleDeleteGrade(grade.id)}>Delete</button>
                        </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}