import {useEffect, useState} from "react";
import api from '../api/axios';
import { Link } from 'react-router-dom';

interface Course {
    id: number;
    name: string;
}

export default function Courses() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [newCourseName, setNewCourseName] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await api.get<Course[]>('/courses');
            setCourses(response.data);
        } catch {
            setError('Failed to load courses');
        }
    };

    const handleCreateCourse = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            await api.post('/courses', { name: newCourseName });
            setNewCourseName('');
            fetchCourses();
        } catch {
            setError('Failed to create course');
        }
    };

    const handleDeleteCourse = async (id: number) => {
        try {
            await api.delete(`/courses/${id}`);
            fetchCourses();
        } catch {
            setError('Failed to delete course');
        }
    };

    return (
        <div>
            <h1>Courses</h1>

            <div className="card">
                <form onSubmit={handleCreateCourse} className="form-row">
                    <input
                        type="text"
                        placeholder="New course name"
                        value={newCourseName}
                        onChange={(e) => setNewCourseName(e.target.value)}
                        required
                    />
                    <button type="submit">Add Course</button>
                </form>

                {error && <p className="error-text">{error}</p>}

                <ul className="item-list">
                    {courses.map((course) => (
                        <li key={course.id} className="item-row">
                            <span>{course.name}</span>
                            <span style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
                            <Link to={`/courses/${course.id}/assignments`}>Assignments</Link>
                            <Link to={`/courses/${course.id}/exams`}>Exams</Link>
                            <Link to={`/courses/${course.id}/grades`}>Grades</Link>
                            <button className="danger" onClick={() => handleDeleteCourse(course.id)}>Delete</button>
                        </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );

}