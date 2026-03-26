import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Проверяем наличие токена
        const token = localStorage.getItem('accessToken');
        const role = localStorage.getItem('userRole');
        const name = localStorage.getItem('userName');
        
        if (token && role) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            setUser({ role, name });
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const response = await axios.post('http://localhost:8000/api/auth/login/', { username: email, password });
        const { access, refresh, role, full_name } = response.data;
        
        localStorage.setItem('accessToken', access);
        localStorage.setItem('refreshToken', refresh);
        localStorage.setItem('userRole', role);
        localStorage.setItem('userName', full_name);
        
        axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;
        setUser({ role, name: full_name });
        return role;
    };

    const register = async (email, password, fullName, phone) => {
        const response = await axios.post('http://localhost:8000/api/auth/register/', {
            email, password, full_name: fullName, phone_number: phone
        });
        const { access, refresh, role } = response.data;
        
        localStorage.setItem('accessToken', access);
        localStorage.setItem('refreshToken', refresh);
        localStorage.setItem('userRole', role);
        
        axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;
        setUser({ role, name: fullName });
        return { role, ...response.data };
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
    };

    const value = {
        user,
        login,
        register,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
