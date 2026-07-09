// services/utilisateurService.js
import api from './api';

const utilisateurService = {
    // Récupérer tous les utilisateurs
    getAll: async () => {
        try {
            const response = await api.get('/Utilisateur');
            return response.data;
        } catch (error) {
            console.error('Erreur chargement utilisateurs:', error);
            return { success: false, data: [] };
        }
    },

    // Récupérer un utilisateur par ID
    getById: async (id) => {
        try {
            const response = await api.get(`/Utilisateur/${id}`);
            return response.data;
        } catch (error) {
            console.error('Erreur chargement utilisateur:', error);
            return { success: false, data: null };
        }
    },

    // Créer un utilisateur
    create: async (userData) => {
        try {
            const response = await api.post('/Utilisateur', userData);
            return response.data;
        } catch (error) {
            console.error('Erreur création utilisateur:', error);
            return { success: false, message: error.response?.data?.message || 'Erreur lors de la création' };
        }
    },

    // Modifier un utilisateur
    update: async (id, userData) => {
        try {
            const response = await api.put(`/Utilisateur/${id}`, userData);
            return response.data;
        } catch (error) {
            console.error('Erreur modification utilisateur:', error);
            return { success: false, message: error.response?.data?.message || 'Erreur lors de la modification' };
        }
    },

    // Changer le mot de passe
    changePassword: async (id, newPassword) => {
        try {
            const response = await api.put(`/Utilisateur/${id}/password`, { motDePasse: newPassword });
            return response.data;
        } catch (error) {
            console.error('Erreur changement mot de passe:', error);
            return { success: false, message: error.response?.data?.message || 'Erreur lors du changement de mot de passe' };
        }
    },

    // Supprimer un utilisateur
    delete: async (id) => {
        try {
            const response = await api.delete(`/Utilisateur/${id}`);
            return response.data;
        } catch (error) {
            console.error('Erreur suppression utilisateur:', error);
            return { success: false, message: error.response?.data?.message || 'Erreur lors de la suppression' };
        }
    },

    // Récupérer les statistiques
    getStatistics: async () => {
        try {
            const response = await api.get('/Utilisateur/statistics');
            return response.data;
        } catch (error) {
            console.error('Erreur chargement statistiques:', error);
            return { success: false, data: { total: 0, scolariteCount: 0, enseignantCount: 0 } };
        }
    },

    // Rechercher des utilisateurs
    search: async (term) => {
        try {
            const response = await api.get(`/Utilisateur/search?term=${term}`);
            return response.data;
        } catch (error) {
            console.error('Erreur recherche utilisateurs:', error);
            return { success: false, data: [] };
        }
    }
};

export default utilisateurService;