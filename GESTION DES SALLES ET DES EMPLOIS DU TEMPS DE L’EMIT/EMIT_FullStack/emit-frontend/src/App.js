// App.js
import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';
import Accueil from './pages/Home/Accueil';
import authService from './services/authService';

// Scolarité
import ScolariteDashboard from './pages/Scolarite/Dashboard';
import GererSalles from './pages/Scolarite/GererSalles';
import GererEnseignants from './pages/Scolarite/GererEnseignants';
import GererGroupes from './pages/Scolarite/GererGroupes';
import GererMatieres from './pages/Scolarite/GererMatieres';
import GererExamens from './pages/Scolarite/GererExamens';
import GererEmploi from './pages/Scolarite/GererEmploi';
import GererUtilisateurs from './pages/Scolarite/GererUtilisateurs';
import GererDemandes from './pages/Scolarite/GererDemandes';

// Enseignant
import EnseignantDashboard from './pages/Enseignant/Dashboard';
import EnseignantDisponibilites from './pages/Enseignant/GererDisponibilites';

// Étudiant
import EmploiDuTempsEtudiant from './pages/Etudiant/EmploiDuTempsEtudiant';
import AvisExamens from './pages/Etudiant/AvisExamens';

// Common
import GererProfil from './pages/Common/GererProfil';

// Layout
import Layout from './components/Layout/Layout';
import PrivateRoute from './components/Common/PrivateRoute';

function App() {
    const navigate = useNavigate();
    const location = useLocation();

    // Vérifier la session au démarrage
    useEffect(() => {
        const checkAndCleanSession = () => {
            if (authService.isAuthenticated() && authService.isSessionExpired()) {
                console.log('Session expirée au démarrage, nettoyage');
                authService.clearCurrentSession();
                if (location.pathname !== '/login' && 
                    !location.pathname.startsWith('/etudiant') &&
                    location.pathname !== '/' &&
                    !location.pathname.startsWith('/emploi-du-temps')) {
                    navigate('/login');
                }
            }
        };
        
        checkAndCleanSession();
    }, [navigate, location]);

    return (
        <>
            <Toaster 
                position="top-right"
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: '#1a1a2e',
                        color: '#fff',
                        borderRadius: '12px',
                    },
                    success: {
                        iconTheme: {
                            primary: '#4caf50',
                            secondary: '#fff',
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: '#f44336',
                            secondary: '#fff',
                        },
                    },
                }}
            />
            <Routes>
                {/* Pages publiques */}
                <Route path="/" element={<Accueil />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                
                {/* Routes Étudiant - PUBLIQUES (pas besoin d'authentification) */}
                <Route path="/etudiant/edt" element={<EmploiDuTempsEtudiant />} />
                <Route path="/etudiant/examens" element={<AvisExamens />} />
                <Route path="/emploi-du-temps" element={<EmploiDuTempsEtudiant />} />
                
                {/* Routes Scolarité - PROTÉGÉES */}
                <Route path="/scolarite" element={
                    <PrivateRoute role="scolarite">
                        <Layout>
                            <ScolariteDashboard />
                        </Layout>
                    </PrivateRoute>
                } />
                <Route path="/scolarite/salles" element={
                    <PrivateRoute role="scolarite">
                        <Layout>
                            <GererSalles />
                        </Layout>
                    </PrivateRoute>
                } />
                <Route path="/scolarite/enseignants" element={
                    <PrivateRoute role="scolarite">
                        <Layout>
                            <GererEnseignants />
                        </Layout>
                    </PrivateRoute>
                } />
                <Route path="/scolarite/examens" element={
                    <PrivateRoute role="scolarite">
                        <Layout>
                            <GererExamens />
                        </Layout>
                    </PrivateRoute>
                } />
                <Route path="/scolarite/groupes" element={
                    <PrivateRoute role="scolarite">
                        <Layout>
                            <GererGroupes />
                        </Layout>
                    </PrivateRoute>
                } />
                <Route path="/scolarite/matieres" element={
                    <PrivateRoute role="scolarite">
                        <Layout>
                            <GererMatieres />
                        </Layout>
                    </PrivateRoute>
                } />
                <Route path="/scolarite/emploi" element={
                    <PrivateRoute role="scolarite">
                        <Layout>
                            <GererEmploi />
                        </Layout>
                    </PrivateRoute>
                } />
                <Route path="/scolarite/utilisateurs" element={
                    <PrivateRoute role="scolarite">
                        <Layout>
                            <GererUtilisateurs />
                        </Layout>
                    </PrivateRoute>
                } />
                <Route path="/scolarite/demandes" element={
                    <PrivateRoute role="scolarite">
                        <Layout>
                            <GererDemandes />
                        </Layout>
                    </PrivateRoute>
                } />
                
                {/* Routes Enseignant - PROTÉGÉES */}
                <Route path="/enseignant" element={
                    <PrivateRoute role="enseignant">
                        <Layout>
                            <EnseignantDashboard />
                        </Layout>
                    </PrivateRoute>
                } />
                <Route path="/enseignant/disponibilites" element={
                    <PrivateRoute role="enseignant">
                        <Layout>
                            <EnseignantDisponibilites />
                        </Layout>
                    </PrivateRoute>
                } />
                <Route path="/enseignant/emploi" element={
                    <PrivateRoute role="enseignant">
                        <Layout>
                            <EmploiDuTempsEtudiant />
                        </Layout>
                    </PrivateRoute>
                } />
                
                {/* Route Profil - PROTÉGÉE pour tous les rôles */}
                <Route path="/profil" element={
                    <PrivateRoute>
                        <Layout>
                            <GererProfil />
                        </Layout>
                    </PrivateRoute>
                } />
                
                {/* Redirection 404 - Page non trouvée */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
}

export default App;