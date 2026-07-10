import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem('token');
            const role = localStorage.getItem('role');
            const username = localStorage.getItem('username');

            if (token && role && username) {
                setUser({ username, role });
            }
            setLoading(false);
        };
        checkAuth();
    }, []);

    const login = async (email, password, role) => {
        try {
            const response = await authService.login(email, password, role);
            if (response.success) {
                localStorage.setItem('token', response.token);
                localStorage.setItem('role', role);
                localStorage.setItem('username', email);
                setUser({ username: email, role });
                return { success: true };
            }
            return { success: false, message: response.message };
        } catch (error) {
            return { success: false, message: 'Erreur de connexion' };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('username');
        setUser(null);
        navigate('/login');
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};