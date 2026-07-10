// services/api.js
import axios from 'axios';
import authService from './authService';

const API_URL = process.env.REACT_APP_API_URL || 'https://localhost:5001/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// Intercepteur pour ajouter le token
api.interceptors.request.use(
    (config) => {
        const token = authService.getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Intercepteur pour gérer les erreurs - SANS REDIRECTION AUTOMATIQUE
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response) {
            console.error(`API Error ${error.response.status}:`, error.response.data);
            // Ne pas rediriger ici, laisser le composant gérer
        }
        return Promise.reject(error);
    }
);

export default api;