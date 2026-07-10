// src/services/indisponibiliteService.js
import api from './api';

const indisponibiliteService = {
    // Récupérer toutes les indisponibilités (scolarité uniquement)
    getAll: async () => {
        try {
            const response = await api.get('/Indisponibilites');
            return response.data;
        } catch (error) {
            console.error('Erreur chargement indisponibilités:', error);
            return { success: false, data: [] };
        }
    },

    // Récupérer les indisponibilités d'un enseignant
    getByEnseignant: async (enseignantId, startDate, endDate) => {
        try {
            const params = {};
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;
            
            const response = await api.get(`/Indisponibilites/enseignant/${enseignantId}`, { params });
            return response.data;
        } catch (error) {
            console.error('Erreur chargement indisponibilités enseignant:', error);
            return { success: false, data: [] };
        }
    },

    // Récupérer une indisponibilité par ID
    getById: async (id) => {
        try {
            const response = await api.get(`/Indisponibilites/${id}`);
            return response.data;
        } catch (error) {
            console.error('Erreur chargement indisponibilité:', error);
            return { success: false, data: null };
        }
    },

    // Créer une indisponibilité
    create: async (indisponibilite) => {
        try {
            const response = await api.post('/Indisponibilites', indisponibilite);
            return response.data;
        } catch (error) {
            console.error('Erreur création indisponibilité:', error);
            return { 
                success: false, 
                message: error.response?.data?.message || 'Erreur lors de la création' 
            };
        }
    },

    // Modifier une indisponibilité
    update: async (id, indisponibilite) => {
        try {
            const response = await api.put(`/Indisponibilites/${id}`, indisponibilite);
            return response.data;
        } catch (error) {
            console.error('Erreur modification indisponibilité:', error);
            return { 
                success: false, 
                message: error.response?.data?.message || 'Erreur lors de la modification' 
            };
        }
    },

    // Supprimer une indisponibilité
    delete: async (id) => {
        try {
            const response = await api.delete(`/Indisponibilites/${id}`);
            return response.data;
        } catch (error) {
            console.error('Erreur suppression indisponibilité:', error);
            return { 
                success: false, 
                message: error.response?.data?.message || 'Erreur lors de la suppression' 
            };
        }
    },

    // Vérifier les conflits
    checkConflict: async (enseignantId, jour, heureDebut, heureFin) => {
        try {
            const response = await api.get('/Indisponibilites/check-conflict', {
                params: { enseignantId, jour, heureDebut, heureFin }
            });
            return response.data;
        } catch (error) {
            console.error('Erreur vérification conflit:', error);
            return { success: false, hasConflict: false };
        }
    }
};

export default indisponibiliteService;