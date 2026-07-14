// services/notificationService.js
import api from './api';

const notificationService = {
    // Récupérer les notifications pour la scolarité
    getForScolarite: async (limit = 50) => {
        try {
            const response = await api.get('/Notifications/scolarite', { params: { limit } });
            return response.data;
        } catch (error) {
            console.error('Erreur chargement notifications scolarité:', error);
            return { success: false, data: [], unreadCount: 0 };
        }
    },

    // Compter les notifications non lues pour la scolarité
    getUnreadCountForScolarite: async () => {
        try {
            const response = await api.get('/Notifications/scolarite/unread-count');
            return response.data;
        } catch (error) {
            console.error('Erreur comptage notifications scolarité:', error);
            return { success: true, unreadCount: 0 };
        }
    },

    // Marquer une notification comme lue
    markAsRead: async (id) => {
        try {
            const response = await api.put(`/Notifications/${id}/read`);
            return response.data;
        } catch (error) {
            console.error('Erreur marquage notification:', error);
            return { success: false };
        }
    }
};

export default notificationService;