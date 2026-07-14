// services/emploiService.js
import api from './api';

const normalizeTime = (t) => {
    if (!t) return '';
    if (typeof t === 'string') {
        const parts = t.split(':');
        if (parts.length === 2) return `${t}:00`;
        if (parts.length >= 3) return parts.slice(0, 3).join(':');
        return t;
    }
    if (typeof t === 'object' && 'hours' in t) {
        const h = String(t.hours).padStart(2, '0');
        const m = String(t.minutes || 0).padStart(2, '0');
        const s = String(t.seconds || 0).padStart(2, '0');
        return `${h}:${m}:${s}`;
    }
    return String(t);
};

const normalizeDate = (d) => {
    if (!d) return null;
    if (typeof d === 'string') return d.split('T')[0];
    return d;
};

const normalizeCours = (c) => ({
    ...c,
    dateDebut: normalizeDate(c.dateDebut),
    dateFin: c.dateFin ? normalizeDate(c.dateFin) : null,
    jourDeLaSemaine: c.jourDeLaSemaine || 1,
    heureDebut: normalizeTime(c.heureDebut),
    heureFin: normalizeTime(c.heureFin),
    estActif: !c.dateFin || new Date(c.dateFin) >= new Date(),
    estExamen: (c.typeCours || 'Cours') === 'Examen',
    session: c.session || null
});

const emploiService = {

    getAll: async () => {
        try {
            const response = await api.get('/Emploi/all');
            if (response.data && response.data.success) {
                return {
                    success: true,
                    data: (response.data.data || []).map(normalizeCours),
                    count: response.data.count || 0
                };
            }
            return { success: false, data: [], count: 0 };
        } catch (error) {
            console.error('Erreur getAll emploi:', error);
            return { success: false, data: [], count: 0 };
        }
    },

    getActifs: async () => {
        try {
            const response = await api.get('/Emploi/actifs');
            if (response.data && response.data.success) {
                return {
                    success: true,
                    data: (response.data.data || []).map(normalizeCours),
                    count: response.data.count || 0
                };
            }
            return { success: false, data: [], count: 0 };
        } catch (error) {
            console.error('Erreur getActifs emploi:', error);
            return { success: false, data: [], count: 0 };
        }
    },

    getByDate: async (date) => {
        try {
            const response = await api.get(`/Emploi?date=${date}`);
            if (response.data && response.data.success) {
                return {
                    success: true,
                    data: (response.data.data || []).map(normalizeCours)
                };
            }
            return { success: false, data: [] };
        } catch (error) {
            console.error('Erreur getByDate emploi:', error);
            return { success: false, data: [] };
        }
    },

    getByDateRange: async (startDate, endDate) => {
        try {
            const response = await api.get(`/Emploi/range?startDate=${startDate}&endDate=${endDate}`);
            if (response.data && response.data.success && Array.isArray(response.data.data)) {
                return {
                    success: true,
                    data: response.data.data.map(normalizeCours)
                };
            }
            return { success: false, data: [] };
        } catch (error) {
            console.error('Erreur getByDateRange emploi:', error);
            return { success: false, data: [] };
        }
    },

    getByGroupe: async (groupeId, startDate, endDate) => {
        try {
            const response = await api.get(`/Emploi/groupe/${groupeId}?startDate=${startDate}&endDate=${endDate}`);
            if (response.data && response.data.success) {
                return {
                    success: true,
                    data: (response.data.data || []).map(normalizeCours)
                };
            }
            return { success: false, data: [] };
        } catch (error) {
            console.error('Erreur getByGroupe emploi:', error);
            return { success: false, data: [] };
        }
    },

    getById: async (id) => {
        try {
            const response = await api.get(`/Emploi/${id}`);
            if (response.data && response.data.success) {
                return {
                    success: true,
                    data: normalizeCours(response.data.data)
                };
            }
            return { success: false, data: null };
        } catch (error) {
            console.error('Erreur getById emploi:', error);
            return { success: false, data: null };
        }
    },

    getAllAvecExclusions: async () => {
        try {
            const response = await api.get('/Emploi/avec-exclusions');
            return response.data;
        } catch (error) {
            console.error('Erreur getAllAvecExclusions:', error);
            throw error;
        }
    },

    getByEnseignant: async (enseignantId, startDate, endDate) => {
        try {
            const response = await api.get(`/Emploi/enseignant/${enseignantId}?startDate=${startDate}&endDate=${endDate}`);
            if (response.data && response.data.success) {
                return {
                    success: true,
                    data: (response.data.data || []).map(normalizeCours)
                };
            }
            return { success: false, data: [] };
        } catch (error) {
            console.error('Erreur getByEnseignant emploi:', error);
            return { success: false, data: [] };
        }
    },

    verifierConflits: async (coursData) => {
        try {
            const response = await api.post('/Emploi/verifier-conflits', {
                dateDebut: normalizeDate(coursData.dateDebut),
                dateFin: coursData.dateFin ? normalizeDate(coursData.dateFin) : null,
                jourDeLaSemaine: parseInt(coursData.jourDeLaSemaine),
                heureDebut: normalizeTime(coursData.heureDebut),
                heureFin: normalizeTime(coursData.heureFin),
                matiereId: parseInt(coursData.matiereId),
                enseignantId: parseInt(coursData.enseignantId),
                salleId: parseInt(coursData.salleId),
                groupeId: parseInt(coursData.groupeId),
                id: coursData.id || 0
            });
            return response.data;
        } catch (error) {
            console.error('Erreur vérification conflits:', error);
            return {
                success: false,
                hasConflits: true,
                conflits: [error.response?.data?.message || 'Erreur lors de la vérification']
            };
        }
    },

    create: async (coursData) => {
        try {
            const payload = {
                dateDebut: normalizeDate(coursData.dateDebut),
                dateFin: coursData.dateFin ? normalizeDate(coursData.dateFin) : null,
                jourDeLaSemaine: parseInt(coursData.jourDeLaSemaine),
                heureDebut: normalizeTime(coursData.heureDebut),
                heureFin: normalizeTime(coursData.heureFin),
                matiereId: parseInt(coursData.matiereId),
                enseignantId: parseInt(coursData.enseignantId),
                salleId: parseInt(coursData.salleId),
                groupeId: parseInt(coursData.groupeId),
                typeCours: coursData.typeCours || 'Cours', // Ajout du type
                session: coursData.session || null
            };
            
            const response = await api.post('/Emploi', payload);
            return response.data;
        } catch (error) {
            console.error('Erreur create emploi:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Erreur lors de la création',
                conflits: error.response?.data?.conflits || []
            };
        }
    },

    createPrioritaireSemaine: async (data) => {
        try {
            const response = await api.post('/Emploi/prioritaire-semaine', data);
            return response.data;
        } catch (error) {
            console.error('Erreur createPrioritaireSemaine:', error);
            throw error;
        }
    },

    // ─── COURS PRIORITAIRE (missionnaire, événement exceptionnel...) ───────
    // Crée un cours en mode prioritaire : le backend met automatiquement en
    // pause les cours normaux en conflit ce jour-là et signale les examens
    // en conflit pour reprogrammation manuelle.
    createPrioritaire: async (data) => {
        try {
            const response = await api.post('/Emploi/prioritaire', data);
            return response.data;
        } catch (error) {
            console.error('Erreur createPrioritaire:', error);
            throw error;
        }
    },

    // ─── EXAMENS À REPROGRAMMER (suite à un conflit avec un cours prioritaire) ─
    getExamensAReprogrammer: async () => {
        try {
            const response = await api.get('/Emploi/examens-a-reprogrammer');
            return response.data;
        } catch (error) {
            console.error('Erreur getExamensAReprogrammer:', error);
            throw error;
        }
    },

    traiterExamenAReprogrammer: async (id) => {
        try {
            const response = await api.put(`/Emploi/examens-a-reprogrammer/${id}/traiter`);
            return response.data;
        } catch (error) {
            console.error('Erreur traiterExamenAReprogrammer:', error);
            throw error;
        }
    },

    update: async (id, coursData) => {
        try {
            const payload = {
                id: parseInt(id),
                dateDebut: normalizeDate(coursData.dateDebut),
                dateFin: coursData.dateFin ? normalizeDate(coursData.dateFin) : null,
                jourDeLaSemaine: parseInt(coursData.jourDeLaSemaine),
                heureDebut: normalizeTime(coursData.heureDebut),
                heureFin: normalizeTime(coursData.heureFin),
                matiereId: parseInt(coursData.matiereId),
                enseignantId: parseInt(coursData.enseignantId),
                salleId: parseInt(coursData.salleId),
                groupeId: parseInt(coursData.groupeId),
                typeCours: coursData.typeCours || 'Cours',
                session: coursData.session || null
            };
            console.log('📤 Payload update:', payload);
            const response = await api.put(`/Emploi/${id}`, payload);
            console.log('📥 Réponse update:', response.data);
            return response.data;
        } catch (error) {
            console.error('❌ Erreur update emploi:', error);
            console.error('❌ Réponse erreur:', error.response?.data);
            return {
                success: false,
                message: error.response?.data?.message || 'Erreur lors de la modification',
                conflits: error.response?.data?.conflits || []
            };
        }
    },

// services/emploiService.js
// Ajouter cette méthode après getStatistics

getExamens: async () => {
    try {
        console.log('🔄 Appel API /Emploi/examens');
        const response = await api.get('/Emploi/examens');
        console.log('📥 Réponse examens:', response.data);
        
        if (response.data && response.data.success) {
            return {
                success: true,
                data: (response.data.data || []).map(normalizeCours),
                count: response.data.count || 0
            };
        }
        return { success: false, data: [], count: 0 };
    } catch (error) {
        console.error('❌ Erreur getExamens emploi:', error);
        console.error('❌ Réponse erreur:', error.response?.data);
        return { success: false, data: [], count: 0 };
    }
},


    cloturer: async (id, dateFin) => {
        try {
            const response = await api.patch(`/Emploi/${id}/cloturer?dateFin=${dateFin}`);
            return response.data;
        } catch (error) {
            console.error('Erreur cloturer emploi:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Erreur lors de la clôture'
            };
        }
    },

    delete: async (id) => {
        try {
            const response = await api.delete(`/Emploi/${id}`);
            return response.data;
        } catch (error) {
            console.error('Erreur delete emploi:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Erreur lors de la suppression'
            };
        }
    },

    getStatistics: async () => {
        try {
            const response = await api.get('/Emploi/statistics');
            if (response.data && response.data.success) {
                return { success: true, data: response.data.data };
            }
            return { success: false, data: { total: 0 } };
        } catch (error) {
            console.error('Erreur getStatistics emploi:', error);
            return { success: false, data: { total: 0 } };
        }
    }
};

export default emploiService;