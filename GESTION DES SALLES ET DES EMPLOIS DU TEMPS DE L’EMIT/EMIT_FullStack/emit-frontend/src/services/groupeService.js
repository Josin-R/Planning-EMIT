import api from './api';

const groupeService = {
    getAll: async () => {
        try {
            const response = await api.get('/Groupe');
            return response.data;
        } catch (error) {
            console.error('Erreur chargement groupes:', error);
            return { success: false, data: [] };
        }
    },
    
    getById: async (id) => {
        try {
            const response = await api.get(`/Groupe/${id}`);
            return response.data;
        } catch (error) {
            console.error('Erreur chargement groupe:', error);
            return { success: false, data: null };
        }
    },
    
    create: async (groupe) => {
        try {
            const response = await api.post('/Groupe', groupe);
            return response.data;
        } catch (error) {
            console.error('Erreur création groupe:', error);
            return { success: false, message: error.response?.data?.message || 'Erreur création' };
        }
    },
    
    update: async (id, groupe) => {
        try {
            const response = await api.put(`/Groupe/${id}`, groupe);
            return response.data;
        } catch (error) {
            console.error('Erreur modification groupe:', error);
            return { success: false, message: error.response?.data?.message || 'Erreur modification' };
        }
    },
    
    delete: async (id) => {
        try {
            const response = await api.delete(`/Groupe/${id}`);
            return response.data;
        } catch (error) {
            console.error('Erreur suppression groupe:', error);
            return { success: false, message: error.response?.data?.message || 'Erreur suppression' };
        }
    }
};

export default groupeService;