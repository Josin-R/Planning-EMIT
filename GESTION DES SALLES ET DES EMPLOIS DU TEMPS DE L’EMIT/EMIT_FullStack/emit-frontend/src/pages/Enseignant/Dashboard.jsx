// pages/Enseignant/Dashboard.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faCalendarAlt, faClock, faChalkboardTeacher, faDoorOpen, 
    faUsers, faSpinner, faSyncAlt, faBook, faUserGraduate,
    faChartLine, faSchool, faBuilding, faChevronLeft, faChevronRight,
    faCalendarWeek, faFilter, faSignOutAlt, faExclamationTriangle,
    faArrowRight, faHome, faEye, faPrint, faDownload
} from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import authService from '../../services/authService';
import toast from 'react-hot-toast';

// ─── COULEURS EMIT ──────────────────────────────────────────────────────────
const C = {
    navy: '#0D1B4B',
    navyDark: '#081236',
    navyLight: '#1A3060',
    navyMid: '#162356',
    sky: '#89C4E1',
    skyDark: '#5aaacf',
    skyLight: '#b8dff0',
    white: '#FFFFFF',
    bgPage: '#F0F6FC',
    textMuted: '#7A9BBD',
    borderLight: 'rgba(137,196,225,0.15)',
    danger: '#ef4444',
    success: '#22c55e',
    warning: '#ffc107',
    info: '#03a9f4',
    border: '#C8DFF0',
    cardBg: '#ffffff',
    muted: '#5a7a9a'
};

const Dashboard = () => {
    const [emplois, setEmplois] = useState([]);
    const [filteredEmplois, setFilteredEmplois] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [currentWeekStart, setCurrentWeekStart] = useState(null);
    const [currentWeekEnd, setCurrentWeekEnd] = useState(null);
    const [weekNumber, setWeekNumber] = useState(0);
    const [viewMode, setViewMode] = useState('tous');
    const [stats, setStats] = useState({
        totalCourses: 0,
        totalHours: 0,
        uniqueGroups: 0,
        uniqueSalles: 0,
        upcomingCourses: 0,
        pastCourses: 0
    });
    
    const navigate = useNavigate();
    const username = authService.getUsername();
    const userEmail = authService.getUserEmail();
    const role = authService.getRole();
    const isAuthenticated = authService.isAuthenticated();
    const [enseignantId, setEnseignantId] = useState(null);
    const [enseignantInfo, setEnseignantInfo] = useState(null);

    // ─── STYLES ──────────────────────────────────────────────────────────────
    const styles = {
        container: {
            padding: '24px',
            maxWidth: '1400px',
            margin: '0 auto',
            fontFamily: "'Segoe UI', sans-serif",
            animation: 'fadeInUp 0.6s ease both'
        },
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '32px',
            flexWrap: 'wrap',
            gap: '20px'
        },
        title: {
            color: C.navy,
            fontSize: '1.8rem',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontWeight: '700',
            letterSpacing: '-0.5px'
        },
        subtitle: {
            color: C.textMuted,
            marginTop: '5px',
            fontSize: '0.95rem'
        },
        headerBtns: {
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap'
        },
        btn: (bg = 'white', color = null) => {
            const isWhite = bg === 'white';
            const finalColor = color || (isWhite ? C.navy : 'white');
            const border = isWhite ? `2px solid ${C.border}` : 'none';
            return {
                background: bg,
                color: finalColor,
                border: border,
                padding: '10px 18px',
                borderRadius: '12px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: '600',
                fontSize: '0.88rem',
                transition: 'all 0.3s ease',
                boxShadow: isWhite ? 'none' : '0 4px 12px rgba(13,27,75,0.15)',
            };
        },
        statsRow: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '16px',
            marginBottom: '24px'
        },
        statCard: (color) => ({
            background: 'white',
            padding: '16px 18px',
            borderRadius: '16px',
            border: `1px solid ${C.border}`,
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            boxShadow: '0 4px 12px rgba(13,27,75,0.04)',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
        }),
        statIcon: {
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.1rem'
        },
        statNumber: {
            fontSize: '1.6rem',
            fontWeight: '700',
            color: C.navy,
            margin: 0,
            lineHeight: 1.2
        },
        statLabel: {
            color: C.muted,
            fontSize: '0.72rem',
            margin: 0,
            fontWeight: '500'
        },
        viewToggle: {
            display: 'flex',
            gap: '10px',
            marginBottom: '24px',
            background: 'white',
            padding: '4px',
            borderRadius: '12px',
            border: `2px solid ${C.border}`,
            width: 'fit-content'
        },
        toggleBtn: (isActive) => ({
            padding: '8px 20px',
            borderRadius: '10px',
            cursor: 'pointer',
            border: 'none',
            fontSize: '0.85rem',
            fontWeight: '600',
            transition: 'all 0.3s ease',
            background: isActive ? C.navy : 'transparent',
            color: isActive ? 'white' : C.navy,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        }),
        weekNav: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'white',
            border: `1px solid ${C.border}`,
            borderRadius: '16px',
            padding: '14px 24px',
            marginBottom: '24px',
            flexWrap: 'wrap',
            gap: '16px',
            boxShadow: '0 4px 12px rgba(13,27,75,0.04)'
        },
        navBtn: {
            padding: '8px 16px',
            background: '#F8FAFC',
            color: C.navy,
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.82rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.3s ease'
        },
        weekInfo: {
            textAlign: 'center'
        },
        weekBadge: {
            background: C.navy,
            color: C.sky,
            padding: '4px 14px',
            borderRadius: '20px',
            fontSize: '0.75rem',
            fontWeight: '700'
        },
        weekRange: {
            color: C.muted,
            fontSize: '0.8rem',
            marginTop: '4px'
        },
        emploiContainer: {
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
        },
        jourSection: {
            background: 'white',
            borderRadius: '20px',
            overflow: 'hidden',
            border: `1px solid ${C.border}`,
            boxShadow: '0 4px 20px rgba(13,27,75,0.04)'
        },
        jourHeader: {
            padding: '14px 24px',
            background: C.bgPage,
            borderBottom: `2px solid ${C.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
        },
        jourHeaderH3: {
            margin: 0,
            color: C.navy,
            fontSize: '1.1rem',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
        },
        jourDate: {
            color: C.muted,
            fontSize: '0.8rem',
            fontWeight: '400'
        },
        coursCount: {
            background: 'rgba(13,27,75,0.08)',
            padding: '4px 14px',
            borderRadius: '20px',
            fontSize: '0.75rem',
            color: C.navy,
            fontWeight: '600'
        },
        coursGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
            gap: '20px',
            padding: '20px'
        },
        coursCard: {
            background: 'white',
            border: `1px solid ${C.border}`,
            borderRadius: '16px',
            overflow: 'hidden',
            transition: 'all 0.3s ease',
            boxShadow: '0 2px 8px rgba(13,27,75,0.04)'
        },
        coursHeader: (color) => ({
            padding: '12px 20px',
            background: color,
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderLeft: `4px solid rgba(255,255,255,0.3)`
        }),
        coursTime: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.78rem',
            fontWeight: '600'
        },
        coursDate: {
            fontSize: '0.7rem',
            opacity: 0.85
        },
        coursBody: {
            padding: '18px 20px'
        },
        coursTitle: {
            marginBottom: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px'
        },
        coursTitleH3: {
            margin: 0,
            fontSize: '1rem',
            color: C.navy,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: '700'
        },
        coursCode: {
            background: 'rgba(13,27,75,0.08)',
            padding: '3px 10px',
            borderRadius: '20px',
            fontSize: '0.7rem',
            color: C.navy,
            fontWeight: '600'
        },
        coursDetails: {
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
        },
        detailItem: {
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: C.muted,
            fontSize: '0.82rem'
        },
        detailStrong: {
            color: C.navy,
            fontWeight: '600'
        },
        todayBadge: {
            background: C.sky,
            color: 'white',
            padding: '2px 10px',
            borderRadius: '12px',
            fontSize: '0.6rem',
            fontWeight: '700',
            marginLeft: '8px'
        },
        emptyState: {
            textAlign: 'center',
            padding: '60px 20px',
            background: 'white',
            borderRadius: '20px',
            border: `1px solid ${C.border}`,
            color: C.muted
        },
        emptyIcon: {
            fontSize: '56px',
            color: C.sky,
            opacity: 0.4,
            marginBottom: '16px'
        },
        emptyTitle: {
            color: C.navy,
            fontSize: '1.2rem',
            fontWeight: '700',
            marginBottom: '8px'
        },
        loadingContainer: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '400px',
            flexDirection: 'column',
            gap: '16px'
        },
        spinner: {
            fontSize: '2.5rem',
            color: C.sky,
            animation: 'spin 1s linear infinite'
        },
        errorContainer: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '400px',
            flexDirection: 'column',
            gap: '16px',
            textAlign: 'center'
        },
        errorIcon: {
            fontSize: '48px',
            color: C.danger
        },
        errorTitle: {
            color: C.danger,
            fontSize: '1.2rem',
            fontWeight: '700',
            margin: 0
        },
        errorText: {
            color: C.muted,
            fontSize: '0.95rem',
            margin: 0
        }
    };

    // ─── RÉCUPÉRATION ENSEIGNANT ID ────────────────────────────────────────
    useEffect(() => {
        const fetchEnseignantId = async () => {
            const storedId = sessionStorage.getItem('enseignantId');
            if (storedId && storedId !== 'null' && storedId !== 'undefined') {
                setEnseignantId(parseInt(storedId));
                return;
            }
            
            try {
                const response = await api.get('/Enseignant/current');
                if (response.data && response.data.success && response.data.data) {
                    const id = response.data.data.id;
                    setEnseignantId(id);
                    setEnseignantInfo(response.data.data);
                    sessionStorage.setItem('enseignantId', id.toString());
                }
            } catch (err) {
                console.error('Erreur récupération enseignantId:', err);
            }
        };
        fetchEnseignantId();
    }, []);

    // ─── VÉRIFICATION AUTH ──────────────────────────────────────────────────
    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login', { replace: true });
            return;
        }
        
        if (role !== 'enseignant') {
            if (role === 'scolarite') {
                navigate('/scolarite', { replace: true });
            } else {
                navigate('/login', { replace: true });
            }
            return;
        }
    }, [isAuthenticated, role, navigate]);

    // ─── CHARGEMENT EMPLOIS ──────────────────────────────────────────────────
    const loadEmplois = useCallback(async () => {
        if (!enseignantId) return;
        
        setLoading(true);
        setError(null);
        
        const today = new Date();
        const startDate = new Date(today);
        startDate.setMonth(today.getMonth() - 1);
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = new Date(today);
        endDate.setMonth(today.getMonth() + 3);
        endDate.setHours(23, 59, 59, 999);
        
        const formattedStartDate = startDate.toISOString().split('T')[0];
        const formattedEndDate = endDate.toISOString().split('T')[0];
        
        try {
            const response = await api.get(`/Emploi/enseignant/${enseignantId}?startDate=${formattedStartDate}&endDate=${formattedEndDate}`);
            
            if (response.data && response.data.success) {
                const coursData = response.data.data || [];
                
                const validCours = coursData.filter(c => {
                    try {
                        const date = new Date(c.jour);
                        return !isNaN(date.getTime()) && date > new Date(1753, 0, 1);
                    } catch {
                        return false;
                    }
                });
                
                setEmplois(validCours);
                setFilteredEmplois(validCours);
                
                const todayDate = new Date();
                todayDate.setHours(0, 0, 0, 0);
                
                setStats({
                    totalCourses: validCours.length,
                    totalHours: calculateTotalHours(validCours),
                    uniqueGroups: new Set(validCours.map(c => c.groupeNom)).size,
                    uniqueSalles: new Set(validCours.map(c => c.salleNom)).size,
                    upcomingCourses: validCours.filter(c => new Date(c.jour) >= todayDate).length,
                    pastCourses: validCours.filter(c => new Date(c.jour) < todayDate).length
                });
            } else {
                setEmplois([]);
                setFilteredEmplois([]);
                setError(response.data?.message || 'Erreur chargement des cours');
            }
        } catch (error) {
            console.error('Erreur chargement emplois:', error);
            
            if (error.response?.status === 401) {
                setError('Session expirée. Veuillez vous reconnecter.');
                authService.clearSession();
                setTimeout(() => navigate('/login', { replace: true }), 1500);
            } else if (error.code === 'ERR_NETWORK') {
                setError('Impossible de contacter le serveur. Vérifiez qu\'il est démarré.');
            } else {
                setError('Erreur lors du chargement des emplois');
            }
            setEmplois([]);
            setFilteredEmplois([]);
        } finally {
            setLoading(false);
        }
    }, [enseignantId, navigate]);

    useEffect(() => {
        if (enseignantId) {
            loadEmplois();
        }
    }, [enseignantId, loadEmplois]);

    // ─── UTILITAIRES ──────────────────────────────────────────────────────────
    const calculateTotalHours = (cours) => {
        let total = 0;
        cours.forEach(c => {
            if (c.heureDebut && c.heureFin) {
                try {
                    const debut = typeof c.heureDebut === 'string' 
                        ? parseFloat(c.heureDebut.split(':')[0]) + (parseFloat(c.heureDebut.split(':')[1]) / 60)
                        : c.heureDebut;
                    const fin = typeof c.heureFin === 'string'
                        ? parseFloat(c.heureFin.split(':')[0]) + (parseFloat(c.heureFin.split(':')[1]) / 60)
                        : c.heureFin;
                    total += (fin - debut);
                } catch (err) {
                    console.warn('Erreur calcul heures:', err);
                }
            }
        });
        return Math.round(total * 10) / 10;
    };

    const getMondayOfWeek = (date) => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = day === 0 ? -6 : 1 - day;
        const monday = new Date(d);
        monday.setDate(d.getDate() + diff);
        monday.setHours(0, 0, 0, 0);
        return monday;
    };

    const getSundayOfWeek = (monday) => {
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        sunday.setHours(23, 59, 59, 999);
        return sunday;
    };

    const getWeekNumber = (date) => {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
        const week1 = new Date(d.getFullYear(), 0, 4);
        return 1 + Math.round(((d - week1) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
    };

    // ─── HANDLERS ────────────────────────────────────────────────────────────
    const previousWeek = () => {
        if (!currentWeekStart) return;
        const newStart = new Date(currentWeekStart);
        newStart.setDate(currentWeekStart.getDate() - 7);
        setCurrentWeekStart(newStart);
        setCurrentWeekEnd(getSundayOfWeek(newStart));
        setWeekNumber(getWeekNumber(newStart));
    };

    const nextWeek = () => {
        if (!currentWeekStart) return;
        const newStart = new Date(currentWeekStart);
        newStart.setDate(currentWeekStart.getDate() + 7);
        setCurrentWeekStart(newStart);
        setCurrentWeekEnd(getSundayOfWeek(newStart));
        setWeekNumber(getWeekNumber(newStart));
    };

    const goToCurrentWeek = () => {
        const today = new Date();
        const monday = getMondayOfWeek(today);
        setCurrentWeekStart(monday);
        setCurrentWeekEnd(getSundayOfWeek(monday));
        setWeekNumber(getWeekNumber(monday));
    };

    const refreshData = async () => {
        setRefreshing(true);
        await loadEmplois();
        setRefreshing(false);
    };

    const handleLogout = () => {
        authService.logout();
        toast.success('Déconnexion réussie');
        navigate('/login', { replace: true });
    };

    const handlePrint = () => {
        window.print();
    };

    const handleExport = () => {
        const csv = [
            ['Date', 'Jour', 'Heure Début', 'Heure Fin', 'Matière', 'Salle', 'Groupe'],
            ...emplois.map(e => {
                const dateObj = new Date(e.jour);
                const jourSemaine = dateObj.toLocaleDateString('fr-FR', { weekday: 'long' });
                const dateFormatee = dateObj.toLocaleDateString('fr-FR');
                return [
                    dateFormatee,
                    jourSemaine,
                    e.heureDebut?.substring(0, 5) || e.heureDebut,
                    e.heureFin?.substring(0, 5) || e.heureFin,
                    e.matiereNom || '',
                    e.salleNom || '',
                    e.groupeNom || ''
                ];
            })
        ].map(row => row.join(',')).join('\n');
        
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', `emploi_du_temps_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Exportation terminée');
    };

    const formatTime = (time) => {
        if (!time) return '';
        if (typeof time === 'string') return time.substring(0, 5);
        return time;
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return dateStr;
            return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
        } catch {
            return dateStr;
        }
    };

    const formatDateLong = (dateStr) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return dateStr;
            return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        } catch {
            return dateStr;
        }
    };

    const getJourSemaine = (dateStr) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return '';
            const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
            return jours[date.getDay()];
        } catch {
            return '';
        }
    };

    const isToday = (dateStr) => {
        try {
            const today = new Date();
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return false;
            return date.toDateString() === today.toDateString();
        } catch {
            return false;
        }
    };

    const getCouleurMatiere = (matiere) => {
        const couleurs = [
            '#4caf50', '#ff9800', '#9c27b0', '#f44336', '#00bcd4', 
            '#e91e63', '#8bc34a', '#795548', '#2196f3', '#ff5722', '#009688', '#673ab7'
        ];
        let hash = 0;
        if (matiere) {
            for (let i = 0; i < matiere.length; i++) {
                hash = ((hash << 5) - hash) + matiere.charCodeAt(i);
                hash |= 0;
            }
        }
        return couleurs[Math.abs(hash) % couleurs.length];
    };

    const groupEmploisByDay = () => {
        const grouped = {};
        let coursToGroup = emplois;
        
        if (viewMode === 'semaine' && currentWeekStart && currentWeekEnd) {
            coursToGroup = emplois.filter(c => {
                try {
                    const coursDate = new Date(c.jour);
                    return coursDate >= currentWeekStart && coursDate <= currentWeekEnd;
                } catch {
                    return false;
                }
            });
        }
        
        coursToGroup.forEach(emploi => {
            try {
                const jourKey = emploi.jour?.split('T')[0] || emploi.jour;
                if (!grouped[jourKey]) {
                    grouped[jourKey] = [];
                }
                grouped[jourKey].push(emploi);
            } catch (err) {
                console.warn('Erreur groupement:', err);
            }
        });
        return grouped;
    };

    useEffect(() => {
        const today = new Date();
        const monday = getMondayOfWeek(today);
        setCurrentWeekStart(monday);
        setCurrentWeekEnd(getSundayOfWeek(monday));
        setWeekNumber(getWeekNumber(monday));
    }, []);

    // ─── RENDU ──────────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div style={styles.container}>
                <div style={styles.loadingContainer}>
                    <FontAwesomeIcon icon={faSpinner} spin style={styles.spinner} />
                    <p style={{ color: C.muted, fontSize: '1rem' }}>Chargement de votre emploi du temps...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={styles.container}>
                <div style={styles.errorContainer}>
                    <FontAwesomeIcon icon={faExclamationTriangle} style={styles.errorIcon} />
                    <h2 style={styles.errorTitle}>Erreur</h2>
                    <p style={styles.errorText}>{error}</p>
                    <button 
                        style={styles.btn(C.navy, 'white')} 
                        onClick={refreshData}
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={faSyncAlt} /> Réessayer
                    </button>
                </div>
            </div>
        );
    }

    const groupedEmplois = groupEmploisByDay();
    const joursOrdonnes = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
    const displayCours = viewMode === 'semaine' && currentWeekStart && currentWeekEnd
        ? emplois.filter(c => {
            try {
                const coursDate = new Date(c.jour);
                return coursDate >= currentWeekStart && coursDate <= currentWeekEnd;
            } catch {
                return false;
            }
          })
        : emplois;

    return (
        <div style={styles.container}>
            <style>
                {`
                    @keyframes spin { to { transform: rotate(360deg); } }
                    @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                    @keyframes fadeIn { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
                    .card-hover:hover { transform: translateY(-3px); box-shadow: 0 8px 30px rgba(13,27,75,0.12) !important; }
                    .btn-hover:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(13,27,75,0.2) !important; }
                    .btn-hover:active { transform: translateY(0); }
                    .stat-card:hover { transform: translateY(-3px); border-color: ${C.sky} !important; box-shadow: 0 8px 24px rgba(13,27,75,0.12) !important; }
                    .cours-card:hover { transform: translateY(-4px); border-color: ${C.sky} !important; box-shadow: 0 8px 24px rgba(13,27,75,0.1) !important; }
                    .nav-btn:hover { background: ${C.navy} !important; color: ${C.sky} !important; }
                    .toggle-btn:hover { transform: translateY(-1px); }
                    @media print {
                        .no-print { display: none !important; }
                        body { background: white; }
                    }
                `}
            </style>

            {/* ─── HEADER ─── */}
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>
                        <FontAwesomeIcon icon={faChalkboardTeacher} style={{ color: C.sky }} />
                        Mon Dashboard
                    </h1>
                    <p style={styles.subtitle}>
                        Bienvenue, <strong>{username || userEmail || 'Enseignant'}</strong>
                        {enseignantInfo && ` • ${enseignantInfo.titre} ${enseignantInfo.nom} ${enseignantInfo.prenom}`}
                    </p>
                </div>
                <div style={styles.headerBtns}>
                    <button 
                        style={styles.btn('white', C.navy)} 
                        onClick={handlePrint} 
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={faPrint} /> Imprimer
                    </button>
                    <button 
                        style={styles.btn('white', C.navy)} 
                        onClick={handleExport} 
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={faDownload} /> Exporter
                    </button>
                    <button 
                        style={styles.btn('white', C.navy)} 
                        onClick={refreshData} 
                        disabled={refreshing}
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={faSyncAlt} spin={refreshing} /> 
                        {refreshing ? 'Actualisation...' : 'Actualiser'}
                    </button>
                </div>
            </div>

            {/* ─── STATS ─── */}
            <div style={styles.statsRow}>
                {[
                    { icon: faCalendarAlt, val: stats.totalCourses, label: 'Cours au total', color: C.navy, bg: `${C.navy}15` },
                    { icon: faClock, val: stats.totalHours, label: 'Heures totales', color: C.sky, bg: `${C.sky}15` },
                    { icon: faUsers, val: stats.uniqueGroups, label: 'Groupes différents', color: C.success, bg: `${C.success}15` },
                    { icon: faDoorOpen, val: stats.uniqueSalles, label: 'Salles utilisées', color: C.warning, bg: `${C.warning}15` },
                    { icon: faCalendarWeek, val: stats.upcomingCourses, label: 'Cours à venir', color: C.info, bg: `${C.info}15` },
                    { icon: faBook, val: stats.pastCourses, label: 'Cours passés', color: C.muted, bg: `${C.muted}15` },
                ].map((s, i) => (
                    <div key={i} style={styles.statCard(s.color)} className="stat-card">
                        <div style={{ ...styles.statIcon, background: s.bg, color: s.color }}>
                            <FontAwesomeIcon icon={s.icon} />
                        </div>
                        <div>
                            <h3 style={styles.statNumber}>{s.val}</h3>
                            <p style={styles.statLabel}>{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* ─── VIEW TOGGLE ─── */}
            <div style={styles.viewToggle}>
                <button 
                    style={styles.toggleBtn(viewMode === 'tous')} 
                    onClick={() => setViewMode('tous')}
                    className="toggle-btn"
                >
                    <FontAwesomeIcon icon={faCalendarAlt} /> Tous les cours
                </button>
                <button 
                    style={styles.toggleBtn(viewMode === 'semaine')} 
                    onClick={() => setViewMode('semaine')}
                    className="toggle-btn"
                >
                    <FontAwesomeIcon icon={faCalendarWeek} /> Vue semaine
                </button>
            </div>

            {/* ─── WEEK NAV ─── */}
            {viewMode === 'semaine' && currentWeekStart && (
                <div style={styles.weekNav}>
                    <button style={styles.navBtn} onClick={previousWeek} className="nav-btn">
                        <FontAwesomeIcon icon={faChevronLeft} /> Semaine précédente
                    </button>
                    <div style={styles.weekInfo}>
                        <span style={styles.weekBadge}>Semaine {weekNumber}</span>
                        <div style={styles.weekRange}>
                            Du {currentWeekStart.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} 
                            au {currentWeekEnd.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button style={styles.navBtn} onClick={nextWeek} className="nav-btn">
                            Semaine suivante <FontAwesomeIcon icon={faChevronRight} />
                        </button>
                        <button 
                            style={{ ...styles.navBtn, background: C.navy, color: C.sky, border: 'none' }} 
                            onClick={goToCurrentWeek}
                            className="nav-btn"
                        >
                            <FontAwesomeIcon icon={faCalendarAlt} /> Aujourd'hui
                        </button>
                    </div>
                </div>
            )}

            {/* ─── CONTENU ─── */}
            {displayCours.length === 0 ? (
                <div style={styles.emptyState}>
                    <FontAwesomeIcon icon={faCalendarAlt} style={styles.emptyIcon} />
                    <h3 style={styles.emptyTitle}>Aucun cours trouvé</h3>
                    <p>
                        {viewMode === 'semaine' 
                            ? 'Vous n\'avez aucun cours cette semaine' 
                            : 'Vous n\'avez aucun cours pour le moment'}
                    </p>
                    <button 
                        style={styles.btn(C.navy, 'white')} 
                        onClick={refreshData}
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={faSyncAlt} /> Actualiser
                    </button>
                </div>
            ) : (
                <div style={styles.emploiContainer}>
                    {joursOrdonnes.map(jour => {
                        const coursDuJour = Object.entries(groupedEmplois)
                            .filter(([date]) => getJourSemaine(date) === jour)
                            .flatMap(([date, cours]) => cours);
                        
                        if (coursDuJour.length === 0) return null;
                        
                        const sortedCours = coursDuJour.sort((a, b) => 
                            (a.heureDebut?.split(':')[0] || 0) - (b.heureDebut?.split(':')[0] || 0)
                        );
                        const firstCoursDate = sortedCours[0]?.jour;
                        
                        return (
                            <div key={jour} style={styles.jourSection}>
                                <div style={styles.jourHeader}>
                                    <div>
                                        <h3 style={styles.jourHeaderH3}>
                                            {jour}
                                            {firstCoursDate && (
                                                <span style={styles.jourDate}>
                                                    {formatDateLong(firstCoursDate)}
                                                    {isToday(firstCoursDate) && (
                                                        <span style={styles.todayBadge}>Aujourd'hui</span>
                                                    )}
                                                </span>
                                            )}
                                        </h3>
                                    </div>
                                    <span style={styles.coursCount}>{sortedCours.length} cours</span>
                                </div>
                                <div style={styles.coursGrid}>
                                    {sortedCours.map((cours, index) => {
                                        const color = getCouleurMatiere(cours.matiereNom);
                                        return (
                                            <div key={cours.id || index} style={styles.coursCard} className="cours-card">
                                                <div style={styles.coursHeader(color)}>
                                                    <span style={styles.coursTime}>
                                                        <FontAwesomeIcon icon={faClock} /> 
                                                        {formatTime(cours.heureDebut)} - {formatTime(cours.heureFin)}
                                                    </span>
                                                    <span style={styles.coursDate}>{formatDate(cours.jour)}</span>
                                                </div>
                                                <div style={styles.coursBody}>
                                                    <div style={styles.coursTitle}>
                                                        <h3 style={styles.coursTitleH3}>
                                                            <FontAwesomeIcon icon={faBook} style={{ color: color }} /> 
                                                            {cours.matiereNom}
                                                        </h3>
                                                        {cours.codeMatiere && (
                                                            <span style={styles.coursCode}>{cours.codeMatiere}</span>
                                                        )}
                                                    </div>
                                                    <div style={styles.coursDetails}>
                                                        <div style={styles.detailItem}>
                                                            <FontAwesomeIcon icon={faDoorOpen} style={{ color: C.sky }} /> 
                                                            Salle: <strong style={styles.detailStrong}>{cours.salleNom}</strong>
                                                        </div>
                                                        <div style={styles.detailItem}>
                                                            <FontAwesomeIcon icon={faUsers} style={{ color: C.sky }} /> 
                                                            Groupe: <strong style={styles.detailStrong}>{cours.groupeNom}</strong>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Dashboard;