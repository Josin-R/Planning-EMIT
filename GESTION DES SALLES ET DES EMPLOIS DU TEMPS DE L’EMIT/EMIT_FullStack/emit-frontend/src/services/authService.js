// services/authService.js
import api from './api';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';
const ROLE_KEY = 'role';
const USERNAME_KEY = 'username';
const USER_EMAIL_KEY = 'userEmail';
const USER_ID_KEY = 'userId';
const ENSEIGNANT_ID_KEY = 'enseignantId';
const SESSION_EXPIRY_KEY = 'sessionExpiry';

const authService = {
    // ─── Gestion du token ──────────────────────────────────────────────
    setToken: (token) => {
        if (token) {
            sessionStorage.setItem(TOKEN_KEY, token);
        }
    },

    getToken: () => {
        return sessionStorage.getItem(TOKEN_KEY);
    },

    // ─── Gestion de l'utilisateur ──────────────────────────────────────
    setUser: (user) => {
        if (user) {
            sessionStorage.setItem(USER_KEY, JSON.stringify(user));
            if (user.id) sessionStorage.setItem(USER_ID_KEY, user.id.toString());
            if (user.role) sessionStorage.setItem(ROLE_KEY, user.role);
            if (user.username) sessionStorage.setItem(USERNAME_KEY, user.username);
            if (user.email) sessionStorage.setItem(USER_EMAIL_KEY, user.email);
            
            if (user.enseignantId) {
                sessionStorage.setItem(ENSEIGNANT_ID_KEY, user.enseignantId.toString());
                console.log('✅ enseignantId stocké:', user.enseignantId);
            } else {
                console.log('⚠️ Aucun enseignantId dans user:', user);
            }
            
            const expiryTime = Date.now() + (8 * 60 * 60 * 1000);
            sessionStorage.setItem(SESSION_EXPIRY_KEY, expiryTime.toString());
        }
    },

    getUser: () => {
        const userStr = sessionStorage.getItem(USER_KEY);
        if (userStr) {
            try {
                return JSON.parse(userStr);
            } catch (e) {
                return null;
            }
        }
        return null;
    },

    getCurrentUser: () => {
        return authService.getUser();
    },

    setCurrentUser: (user) => {
        authService.setUser(user);
    },

    // ─── Getters ────────────────────────────────────────────────────────
    getUserId: () => {
        const userId = sessionStorage.getItem(USER_ID_KEY);
        if (userId) return parseInt(userId);
        const user = authService.getUser();
        return user?.id || null;
    },

    getRole: () => {
        return sessionStorage.getItem(ROLE_KEY);
    },

    getUsername: () => {
        return sessionStorage.getItem(USERNAME_KEY);
    },

    getUserEmail: () => {
        return sessionStorage.getItem(USER_EMAIL_KEY);
    },

    getEnseignantId: () => {
        const role = authService.getRole();
        console.log('getEnseignantId - Role:', role);
        
        if (role !== 'enseignant') {
            console.log('Role non enseignant, retour null');
            return null;
        }
        
        const enseignantId = sessionStorage.getItem(ENSEIGNANT_ID_KEY);
        console.log('getEnseignantId - sessionStorage value:', enseignantId);
        
        if (enseignantId) {
            return parseInt(enseignantId);
        }
        
        const user = authService.getUser();
        console.log('getEnseignantId - from user object:', user?.enseignantId);
        return user?.enseignantId || null;
    },

    // ─── Gestion de session ────────────────────────────────────────────
    isSessionExpired: () => {
        const expiryTime = sessionStorage.getItem(SESSION_EXPIRY_KEY);
        if (!expiryTime) return true;
        return Date.now() >= parseInt(expiryTime);
    },

    refreshSession: () => {
        const expiryTime = Date.now() + (8 * 60 * 60 * 1000);
        sessionStorage.setItem(SESSION_EXPIRY_KEY, expiryTime.toString());
    },

    isAuthenticated: () => {
        const token = sessionStorage.getItem(TOKEN_KEY);
        const role = sessionStorage.getItem(ROLE_KEY);
        if (!token || !role) return false;
        if (authService.isSessionExpired()) {
            sessionStorage.clear();
            return false;
        }
        return true;
    },

    clearSession: () => {
        sessionStorage.clear();
        console.log('Session nettoyée');
    },

    // ─── Authentification ──────────────────────────────────────────────
    login: async (email, password, role) => {
        try {
            console.log('📤 Tentative de connexion:', { email, role });
            
            const response = await api.post('/Auth/login', { email, password, role });
            console.log('📥 Réponse login:', response.data);
            
            if (response.data && response.data.success) {
                const { token, id, username, role: userRole, email: userEmail, enseignantId } = response.data.data;
                
                console.log('📦 Données reçues:', { id, userRole, enseignantId });
                
                // Nettoyer la session
                sessionStorage.clear();
                
                // Stocker le token
                authService.setToken(token);
                
                // Stocker les informations utilisateur
                authService.setUser({
                    id: id,
                    email: userEmail || email,
                    username: username || userEmail || email,
                    role: userRole,
                    enseignantId: enseignantId || null
                });
                
                console.log('🔍 Vérification post-stockage - enseignantId:', sessionStorage.getItem('enseignantId'));
                
                return { success: true, role: userRole };
            }
            
            return { success: false, message: response.data?.message || 'Erreur de connexion' };
        } catch (error) {
            console.error('❌ Erreur login:', error);
            return { success: false, message: 'Erreur de connexion au serveur' };
        }
    },
    
    register: async (userData) => {
        try {
            console.log('📤 Tentative d\'inscription:', userData);
            const response = await api.post('/Auth/register-demande', userData);
            console.log('📥 Réponse inscription:', response.data);
            
            if (response.data && response.data.success) {
                return { success: true, message: response.data.message };
            }
            return { success: false, message: response.data?.message || 'Erreur lors de l\'inscription' };
        } catch (error) {
            console.error('❌ Erreur register:', error);
            return { success: false, message: error.response?.data?.message || 'Erreur de connexion au serveur' };
        }
    },
    
    logout: () => {
        sessionStorage.clear();
        console.log('Déconnexion réussie');
    },

    // ─── Gestion du profil ─────────────────────────────────────────────
    getUserInfo: async () => {
        try {
            const userId = authService.getUserId();
            if (!userId) {
                console.error('Aucun ID utilisateur trouvé');
                return null;
            }
            
            const response = await api.get(`/Utilisateur/${userId}`);
            if (response.data && response.data.success) {
                return response.data.data;
            }
            return null;
        } catch (error) {
            console.error('❌ Erreur récupération profil:', error);
            return null;
        }
    },

    updateProfile: async (userData) => {
        try {
            const token = authService.getToken();
            if (!token) {
                return {
                    success: false,
                    message: 'Vous devez être connecté'
                };
            }

            console.log('📤 Mise à jour profil - Données:', userData);

            const response = await api.put('/Utilisateur/profil', {
                email: userData.email,
                nom: userData.nom,
                prenom: userData.prenom,
                telephone: userData.telephone,
                adresse: userData.adresse
            });

            console.log('📥 Réponse mise à jour profil:', response.data);

            if (response.data && response.data.success) {
                const currentUser = authService.getCurrentUser();
                if (currentUser) {
                    currentUser.email = userData.email || currentUser.email;
                    currentUser.nom = userData.nom || currentUser.nom;
                    currentUser.prenom = userData.prenom || currentUser.prenom;
                    currentUser.telephone = userData.telephone || currentUser.telephone;
                    currentUser.adresse = userData.adresse || currentUser.adresse;
                    
                    if (userData.nom || userData.prenom) {
                        currentUser.username = `${userData.prenom || ''} ${userData.nom || ''}`.trim() || currentUser.username;
                    }
                    
                    authService.setCurrentUser(currentUser);
                    console.log('✅ Utilisateur mis à jour dans le localStorage');
                }
                
                authService.refreshSession();
                return response.data;
            }

            return response.data || { success: false, message: 'Erreur lors de la mise à jour' };
        } catch (error) {
            console.error('❌ Erreur mise à jour profil:', error);
            
            if (error.response?.status === 401) {
                console.log('⚠️ Session expirée, mais on ne redirige pas immédiatement');
                return {
                    success: false,
                    message: 'Session expirée, veuillez vous reconnecter',
                    requiresReauth: true
                };
            }
            
            return {
                success: false,
                message: error.response?.data?.message || 'Erreur lors de la mise à jour'
            };
        }
    },

    changePassword: async (currentPassword, newPassword) => {
        try {
            const response = await api.put('/Utilisateur/change-password', {
                currentPassword,
                newPassword
            });
            return response.data;
        } catch (error) {
            console.error('❌ Erreur changement mot de passe:', error);
            return {
                success: false,
                message: error.response?.data?.message || 'Erreur lors du changement de mot de passe'
            };
        }
    },

    // ─── Gestion des rôles ─────────────────────────────────────────────
    hasRole: (role) => {
        const userRole = authService.getRole();
        return userRole === role;
    },

    isScolarite: () => {
        return authService.hasRole('scolarite');
    },

    isEnseignant: () => {
        return authService.hasRole('enseignant');
    },

    isEtudiant: () => {
        return authService.hasRole('etudiant');
    },

    // ─── Utilitaires ────────────────────────────────────────────────────
    getRoleLabel: (role) => {
        const labels = {
            'scolarite': 'Scolarité',
            'enseignant': 'Enseignant',
            'etudiant': 'Étudiant',
            'admin': 'Administrateur'
        };
        return labels[role] || role;
    },

    getStatutLabel: (statut) => {
        const labels = {
            'actif': '✅ Actif',
            'en_attente': '⏳ En attente',
            'inactif': '❌ Inactif',
            'suspendu': '⛔ Suspendu'
        };
        return labels[statut] || statut;
    },

    getStatutBadgeColor: (statut) => {
        const colors = {
            'actif': '#22c55e',
            'en_attente': '#ffc107',
            'inactif': '#ef4444',
            'suspendu': '#ef4444'
        };
        return colors[statut] || '#7A9BBD';
    },

    getRoleBadgeColor: (role) => {
        const colors = {
            'scolarite': '#89C4E1',
            'enseignant': '#22c55e',
            'etudiant': '#ffc107',
            'admin': '#8b5cf6'
        };
        return colors[role] || '#7A9BBD';
    }
};

export default authService;