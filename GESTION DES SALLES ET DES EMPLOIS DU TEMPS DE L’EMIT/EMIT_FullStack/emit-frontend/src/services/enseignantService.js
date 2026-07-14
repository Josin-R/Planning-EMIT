import api from './api';

const enseignantService = {
    // Récupérer tous les enseignants
    getAll: async () => {
        try {
            const response = await api.get('/Enseignant');
            return response.data;
        } catch (error) {
            console.error('Erreur getAll enseignants:', error);
            throw error;
        }
    },

    // Récupérer un enseignant par ID
    getById: async (id) => {
        try {
            const response = await api.get(`/Enseignant/${id}`);
            return response.data;
        } catch (error) {
            console.error('Erreur getById enseignant:', error);
            throw error;
        }
    },

    // Créer un enseignant
    create: async (enseignant) => {
        try {
            const response = await api.post('/Enseignant', enseignant);
            return response.data;
        } catch (error) {
            console.error('Erreur create enseignant:', error);
            throw error;
        }
    },

    // Modifier un enseignant
    update: async (id, enseignant) => {
        try {
            // Vérifier que l'ID est valide
            if (!id || id <= 0) {
                throw new Error('ID invalide');
            }
            const response = await api.put(`/Enseignant/${id}`, enseignant);
            return response.data;
        } catch (error) {
            console.error('Erreur update enseignant:', error);
            throw error;
        }
    },

    // Supprimer un enseignant
    delete: async (id) => {
        try {
            const response = await api.delete(`/Enseignant/${id}`);
            return response.data;
        } catch (error) {
            console.error('Erreur delete enseignant:', error);
            throw error;
        }
    },

    // Récupérer les statistiques
    getStatistics: async () => {
        try {
            const response = await api.get('/Enseignant/statistics');
            return response.data;
        } catch (error) {
            console.error('Erreur getStatistics enseignant:', error);
            throw error;
        }
    }
};

export default enseignantService;