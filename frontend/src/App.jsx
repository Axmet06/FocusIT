import { Routes, Route, Navigate } from 'react-router-dom';
import StudentDashboard from './pages/StudentDashboard';
import MentorDashboard from './pages/MentorDashboard';
import CuratorDashboard from './pages/CuratorDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <div className="app-container">
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/student" element={
            <ProtectedRoute allowedRoles={['STUDENT', 'MENTOR', 'CURATOR']}>
              <StudentDashboard />
            </ProtectedRoute>
          } />
          <Route path="/mentor" element={
            <ProtectedRoute allowedRoles={['MENTOR', 'CURATOR']}>
              <MentorDashboard />
            </ProtectedRoute>
          } />
          <Route path="/curator" element={
            <ProtectedRoute allowedRoles={['CURATOR']}>
              <CuratorDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </main>
    </div>
  );
}

export default App;
