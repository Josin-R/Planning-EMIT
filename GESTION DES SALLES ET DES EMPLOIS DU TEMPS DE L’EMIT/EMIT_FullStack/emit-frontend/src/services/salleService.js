// src/services/salleService.js
import api from './api';

const salleService = {
    getAll: async () => {
        try {
            const response = await api.get('/Salle');
            return response.data;
        } catch (error) {
            console.error('Erreur getAll salles:', error);
            throw error;
        }
    },

    getDisponibles: async () => {
        try {
            const response = await api.get('/Salle/disponibles');
            return response.data;
        } catch (error) {
            console.error('Erreur getDisponibles:', error);
            throw error;
        }
    },

    getById: async (id) => {
        try {
            const response = await api.get(`/Salle/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Erreur getById ${id}:`, error);
            throw error;
        }
    },

    getDisponibiliteComplete: async (id, date) => {
        try {
            const dateStr = date ? date.toISOString().split('T')[0] : '';
            console.log(`🔍 Récupération disponibilité: salle=${id}, date=${dateStr}`);
            const response = await api.get(`/Salle/${id}/disponibilite-complete?date=${dateStr}`);
            console.log('📊 Réponse reçue:', response.data);
            return response.data;
        } catch (error) {
            console.error(`Erreur getDisponibiliteComplete ${id}:`, error);
            throw error;
        }
    },

    create: async (data) => {
        try {
            const response = await api.post('/Salle', data);
            return response.data;
        } catch (error) {
            console.error('Erreur create salle:', error);
            throw error;
        }
    },

    update: async (id, data) => {
        try {
            const response = await api.put(`/Salle/${id}`, data);
            return response.data;
        } catch (error) {
            console.error(`Erreur update salle ${id}:`, error);
            throw error;
        }
    },

    delete: async (id) => {
        try {
            const response = await api.delete(`/Salle/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Erreur delete salle ${id}:`, error);
            throw error;
        }
    },

    getStatutAMoment: async (date, heure) => {
        try {
            const response = await api.get(`/Salle/statut-a-moment?date=${date}&heure=${heure}`);
            return response.data;
        } catch (error) {
            console.error('Erreur getStatutAMoment:', error);
            throw error;
        }
    },

    getStatistics: async () => {
        try {
            const response = await api.get('/Salle/statistics');
            return response.data;
        } catch (error) {
            console.error('Erreur getStatistics:', error);
            throw error;
        }
    }
};

export default salleService;