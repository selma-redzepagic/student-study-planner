import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import Assignments from './pages/Assignments';
import Exams from './pages/Exams';
import Grades from './pages/Grades';
import StudySessions from './pages/StudySessions';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout.tsx';
import Schedule from './pages/Schedule.tsx';
import Register from "./pages/Register.tsx";
import Attendance from "./pages/Attendance.tsx";
import Semester from "./pages/Semester.tsx";

function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/login" />} />

            <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
            <Route path="/courses" element={<ProtectedRoute><Layout><Courses /></Layout></ProtectedRoute>} />
            <Route path="/courses/:courseId/assignments" element={<ProtectedRoute><Layout><Assignments /></Layout></ProtectedRoute>} />
            <Route path="/courses/:courseId/exams" element={<ProtectedRoute><Layout><Exams /></Layout></ProtectedRoute>} />
            <Route path="/courses/:courseId/grades" element={<ProtectedRoute><Layout><Grades /></Layout></ProtectedRoute>} />
            <Route path="/study-sessions" element={<ProtectedRoute><Layout><StudySessions /></Layout></ProtectedRoute>} />
            <Route path="/schedule" element={<ProtectedRoute><Layout><Schedule /></Layout></ProtectedRoute>} />
            <Route path="/register" element={<Register />} />
            <Route path="/attendance" element={<ProtectedRoute><Layout><Attendance /></Layout></ProtectedRoute>} />
            <Route path="/semester" element={<ProtectedRoute><Layout><Semester /></Layout></ProtectedRoute>} />
        </Routes>
    );
}

export default App;
