import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) return <div>Загрузка...</div>;

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Проверка ролей: если роль не совпадает — перекидываем на нужную страницу
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        if (user.role === 'MENTOR') return <Navigate to="/mentor" replace />;
        if (user.role === 'CURATOR') return <Navigate to="/curator" replace />;
        return <Navigate to="/student" replace />;
    }

    return children;
};

export default ProtectedRoute;
