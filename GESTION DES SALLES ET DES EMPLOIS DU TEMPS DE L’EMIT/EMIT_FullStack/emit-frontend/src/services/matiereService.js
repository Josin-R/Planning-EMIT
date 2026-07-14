import api from './api';

const matiereService = {
    getAll: async () => {
        try {
            const response = await api.get('/Matiere');
            return response.data;
        } catch (error) {
            console.error('Erreur getAll matieres:', error);
            return { success: false, data: [] };
        }
    },

    getAllWithEnseignants: async () => {
        try {
            const response = await api.get('/Matiere/with-enseignants');
            return response.data;
        } catch (error) {
            console.error('Erreur getAllWithEnseignants:', error);
            return { success: false, data: [] };
        }
    },

    getById: async (id) => {
        try {
            const response = await api.get(`/Matiere/${id}`);
            return response.data;
        } catch (error) {
            console.error('Erreur getById matiere:', error);
            return { success: false, data: null };
        }
    },

    getEnseignantsByMatiere: async (matiereId) => {
        try {
            const response = await api.get(`/Matiere/${matiereId}/enseignants`);
            return response.data;
        } catch (error) {
            console.error('Erreur getEnseignantsByMatiere:', error);
            return { success: false, data: [] };
        }
    },

    create: async (matiere) => {
        try {
            const response = await api.post('/Matiere', matiere);
            return response.data;
        } catch (error) {
            console.error('Erreur create matiere:', error);
            return { success: false, message: error.response?.data?.message || 'Erreur création' };
        }
    },

    update: async (id, matiere) => {
        try {
            const response = await api.put(`/Matiere/${id}`, matiere);
            return response.data;
        } catch (error) {
            console.error('Erreur update matiere:', error);
            return { success: false, message: error.response?.data?.message || 'Erreur modification' };
        }
    },

    delete: async (id) => {
        try {
            const response = await api.delete(`/Matiere/${id}`);
            return response.data;
        } catch (error) {
            console.error('Erreur delete matiere:', error);
            return { success: false, message: error.response?.data?.message || 'Erreur suppression' };
        }
    },

    getStatistics: async () => {
        try {
            const response = await api.get('/Matiere/statistics');
            return response.data;
        } catch (error) {
            console.error('Erreur getStatistics matiere:', error);
            return { success: false, data: { total: 0, enseignantsCount: 0 } };
        }
    }
};

export default matiereService;