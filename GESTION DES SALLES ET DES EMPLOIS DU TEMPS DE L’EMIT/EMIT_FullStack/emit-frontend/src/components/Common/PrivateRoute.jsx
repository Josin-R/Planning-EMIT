// components/Common/PrivateRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import authService from '../../services/authService';

const PrivateRoute = ({ children, role }) => {
    // Vérification simple sans état pour éviter les boucles
    const token = authService.getToken();
    const userRole = authService.getRole();
    
    console.log('PrivateRoute - Token:', !!token, 'Role:', userRole, 'Required:', role);
    
    // Pas de token -> redirection vers login
    if (!token) {
        console.log('Pas de token, redirection vers login');
        return <Navigate to="/login" replace />;
    }
    
    // Token existe mais rôle incorrect
    if (role && userRole !== role) {
        console.log(`Rôle incorrect: ${userRole} !== ${role}`);
        // Rediriger vers le dashboard approprié si possible
        if (userRole === 'scolarite') {
            return <Navigate to="/scolarite" replace />;
        } else if (userRole === 'enseignant') {
            return <Navigate to="/enseignant" replace />;
        } else {
            return <Navigate to="/login" replace />;
        }
    }
    
    // Tout est bon
    return children;
};

export default PrivateRoute;