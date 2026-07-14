// pages/Enseignant/Dashboard.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faCalendarAlt, faClock, faChalkboardTeacher, faDoorOpen, 
    faUsers, faSpinner, faSyncAlt, faBook, faUserGraduate,
    faChartLine, faChevronLeft, faChevronRight, faTimes, faEyeSlash,
    faCalendarWeek, faFilter, faSignOutAlt, faExclamationTriangle,
    faHome, faEye, faPrint, faDownload,
    faList, faTable, faInfoCircle, faCheckCircle
} from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import authService from '../../services/authService';
import toast from 'react-hot-toast';

// ─── COULEURS ──────────────────────────────────────────────────────────────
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

const COLORS = [
    '#0D1B4B', '#1E3A8A', '#0284C7', '#0EA5E9', '#06B6D4',
    '#4F46E5', '#7C3AED', '#16A34A', '#EA580C', '#0F766E'
];

// ─── CONSTANTES ─────────────────────────────────────────────────────────────
const MOIS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

const JOURS_SEMAINE = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];

const SLOTS = Array.from({ length: 11 }, (_, i) => {
    const h = i + 7;
    const start = `${String(h).padStart(2, '0')}:00`;
    const end = `${String(h + 1).padStart(2, '0')}:00`;
    return { start, end, label: `${start} - ${end}` };
});

const ROW_HEIGHT = 65;

// ─── FONCTIONS UTILITAIRES ────────────────────────────────────────────────

const parseTime = (t) => {
    if (!t) return '';
    
    if (typeof t === 'string') {
        if (t.includes(':')) {
            const parts = t.split(':');
            if (parts.length >= 2) {
                return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
            }
        }
        return t.substring(0, 5);
    }
    
    if (typeof t === 'object' && t !== null) {
        if ('hours' in t) {
            const h = String(t.hours || 0).padStart(2, '0');
            const m = String(t.minutes || 0).padStart(2, '0');
            return `${h}:${m}`;
        }
        if ('hour' in t) {
            const h = String(t.hour || 0).padStart(2, '0');
            const m = String(t.minute || 0).padStart(2, '0');
            return `${h}:${m}`;
        }
        if (t.toString && t.toString().startsWith('PT')) {
            const str = t.toString();
            const hours = str.match(/(\d+)H/);
            const minutes = str.match(/(\d+)M/);
            const h = hours ? String(parseInt(hours[1])).padStart(2, '0') : '00';
            const m = minutes ? String(parseInt(minutes[1])).padStart(2, '0') : '00';
            return `${h}:${m}`;
        }
    }
    
    return String(t).substring(0, 5);
};

const toMin = (hhmm) => {
    if (!hhmm) return 0;
    const str = parseTime(hhmm);
    if (!str) return 0;
    const parts = str.split(':');
    if (parts.length < 2) return 0;
    const h = parseInt(parts[0]) || 0;
    const m = parseInt(parts[1]) || 0;
    return h * 60 + m;
};

const getMondayFromDate = (dateStr) => {
    if (!dateStr) {
        const today = new Date();
        dateStr = today.toISOString().split('T')[0];
    }
    
    const d = new Date(dateStr + 'T12:00:00');
    if (isNaN(d.getTime())) {
        console.error('Date invalide:', dateStr);
        return null;
    }
    
    const day = d.getDay();
    const diff = day === 0 ? 6 : day - 1;
    const monday = new Date(d);
    monday.setDate(d.getDate() - diff);
    return monday.toISOString().split('T')[0];
};

const getWeekDates = (mondayStr) => {
    if (!mondayStr || mondayStr === 'Invalid Date') {
        const today = new Date();
        mondayStr = getMondayFromDate(today.toISOString().split('T')[0]);
    }
    
    const dates = [];
    const base = new Date(mondayStr + 'T12:00:00');
    
    if (isNaN(base.getTime())) {
        const today = new Date();
        const validMonday = getMondayFromDate(today.toISOString().split('T')[0]);
        const validBase = new Date(validMonday + 'T12:00:00');
        
        for (let i = 0; i < 5; i++) {
            const d = new Date(validBase);
            d.setDate(validBase.getDate() + i);
            dates.push(d.toISOString().split('T')[0]);
        }
        return dates;
    }
    
    for (let i = 0; i < 5; i++) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
};

const formatDayHeader = (dateStr) => {
    if (!dateStr) return '';
    try {
        const d = new Date(dateStr + 'T12:00:00');
        if (isNaN(d.getTime())) return '';
        return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }).toUpperCase();
    } catch {
        return '';
    }
};

const formatWeekRange = (mondayStr) => {
    if (!mondayStr) {
        const today = new Date();
        mondayStr = getMondayFromDate(today.toISOString().split('T')[0]);
    }
    
    try {
        const dates = getWeekDates(mondayStr);
        if (!dates || dates.length === 0) return 'Semaine en cours';
        
        const s = new Date(dates[0] + 'T12:00:00');
        const e = new Date(dates[4] + 'T12:00:00');
        
        if (isNaN(s.getTime()) || isNaN(e.getTime())) return 'Semaine en cours';
        
        if (s.getMonth() === e.getMonth()) {
            return `${s.getDate()} – ${e.getDate()} ${MOIS_LONG[e.getMonth()]} ${e.getFullYear()}`;
        }
        return `${s.getDate()} ${MOIS_LONG[s.getMonth()]} – ${e.getDate()} ${MOIS_LONG[e.getMonth()]} ${e.getFullYear()}`;
    } catch (error) {
        return 'Semaine en cours';
    }
};

const formatDateLong = (dateStr) => {
    if (!dateStr) return '';
    try {
        const d = new Date(dateStr + 'T12:00:00');
        if (isNaN(d.getTime())) return '';
        return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
        return '';
    }
};

const getJourSemaine = (dateStr) => {
    if (!dateStr) return '';
    try {
        const date = new Date(dateStr + 'T12:00:00');
        if (isNaN(date.getTime())) return '';
        const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
        return jours[date.getDay()];
    } catch {
        return '';
    }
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

// ─── COMPOSANT PRINCIPAL ──────────────────────────────────────────────────

const DashboardEnseignant = () => {
    const [emplois, setEmplois] = useState([]);
    const [filteredEmplois, setFilteredEmplois] = useState([]);
    const [weekCours, setWeekCours] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [viewMode, setViewMode] = useState('semaine');
    const [weekStart, setWeekStart] = useState(() => {
        const today = new Date().toISOString().split('T')[0];
        return getMondayFromDate(today);
    });
    const [selectedDate, setSelectedDate] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [showAll, setShowAll] = useState(true);
    const [hoveredId, setHoveredId] = useState(null);
    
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
            maxWidth: '1500px',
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
        toolbar: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px',
            flexWrap: 'wrap',
            gap: '16px'
        },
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
        weekLabel: {
            color: C.navy,
            fontWeight: '800',
            fontSize: '1.1rem'
        },
        gridWrapper: {
            overflowX: 'auto',
            background: 'white',
            borderRadius: '20px',
            border: `1px solid ${C.border}`,
            boxShadow: '0 8px 30px rgba(13,27,75,0.04)',
            padding: '20px'
        },
        table: {
            width: '100%',
            borderCollapse: 'collapse',
            minWidth: '750px'
        },
        thHeure: {
            background: '#F8FAFC',
            color: C.textMuted,
            padding: '14px 12px',
            fontSize: '0.85rem',
            textAlign: 'center',
            border: `1px solid ${C.border}`,
            width: '90px',
            fontWeight: '700',
            height: `${ROW_HEIGHT}px`
        },
        thJour: (isToday) => ({ 
            background: isToday ? C.navy : '#F8FAFC', 
            color: isToday ? 'white' : C.navy, 
            padding: '14px 12px', 
            textAlign: 'center', 
            border: `1px solid ${C.border}`, 
            fontWeight: '800', 
            fontSize: '0.9rem', 
            minWidth: '150px',
            height: `${ROW_HEIGHT}px`,
            boxShadow: isToday ? '0 4px 12px rgba(13,27,75,0.15)' : 'none' 
        }),
        tdHeure: {
            background: '#F8FAFC',
            color: C.navyLight,
            fontSize: '0.85rem',
            textAlign: 'center',
            border: `1px solid ${C.border}`,
            padding: '10px 8px',
            verticalAlign: 'middle',
            position: 'sticky',
            left: 0,
            zIndex: 1,
            minWidth: '120px',
            height: `${ROW_HEIGHT}px`,
            fontWeight: '700',
            letterSpacing: '0.3px'
        },
        tdCell: {
            border: `1px solid ${C.border}`,
            verticalAlign: 'middle',
            padding: '5px',
            position: 'relative',
            background: 'white',
            height: `${ROW_HEIGHT}px`,
            minHeight: `${ROW_HEIGHT}px`
        },
        coursGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
            gap: '24px'
        },
        coursCard: {
            background: 'white',
            border: `1px solid ${C.border}`,
            borderRadius: '20px',
            overflow: 'hidden',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            boxShadow: '0 4px 20px rgba(13,27,75,0.03)'
        },
        cardHeader: (color) => ({
            padding: '14px 20px',
            background: color || C.navy,
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontWeight: '700'
        }),
        cardBody: {
            padding: '20px'
        },
        coursTitle: {
            margin: '0 0 12px',
            color: C.navy,
            fontSize: '1.15rem',
            fontWeight: '800'
        },
        infoItem: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: C.textMuted,
            fontSize: '0.88rem',
            marginBottom: '8px'
        },
        infoStrong: {
            color: C.navyLight,
            marginLeft: '4px',
            fontWeight: '600'
        },
        sectionTitle: {
            marginBottom: '20px',
            color: C.navy,
            fontSize: '1.25rem',
            fontWeight: '800',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap'
        },
        emptyState: {
            textAlign: 'center',
            padding: '60px 20px',
            background: 'white',
            border: `1px solid ${C.border}`,
            borderRadius: '20px',
            boxShadow: '0 4px 20px rgba(13,27,75,0.03)'
        },
        emptyIcon: {
            fontSize: '56px',
            color: C.sky,
            opacity: 0.7,
            marginBottom: '20px'
        },
        emptyTitle: {
            color: C.navy,
            marginTop: '16px',
            fontWeight: '800',
            fontSize: '1.2rem'
        },
        emptyText: {
            color: C.textMuted
        },
        dateInput: {
            padding: '10px 14px',
            background: 'white',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            outline: 'none'
        },
        searchInput: {
            padding: '10px 14px',
            background: 'white',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            width: '260px',
            outline: 'none'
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
                console.log('Réponse /Enseignant/current:', response.data);
                
                if (response.data && response.data.success && response.data.data) {
                    const id = response.data.data.id;
                    setEnseignantId(id);
                    setEnseignantInfo(response.data.data);
                    sessionStorage.setItem('enseignantId', id.toString());
                } else {
                    console.error('Aucun enseignant trouvé pour cet utilisateur');
                    toast.error('Aucun enseignant associé à ce compte. Veuillez contacter l\'administrateur.');
                }
            } catch (err) {
                console.error('Erreur récupération enseignantId:', err);
                toast.error('Erreur lors de la récupération des informations enseignant');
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
        if (!enseignantId) {
            console.log('❌ Aucun enseignantId disponible');
            setLoading(false);
            return;
        }
        
        setLoading(true);
        
        try {
            console.log(`🔍 Chargement des cours pour enseignantId: ${enseignantId}`);
            
            const response = await api.get(`/Emploi/enseignant/${enseignantId}`);
            console.log('📊 Réponse API:', response.data);
            
            if (response.data && response.data.success) {
                const coursData = response.data.data || [];
                console.log(`✅ ${coursData.length} cours récupérés`);
                
                // Helper : extrait une date propre "yyyy-MM-dd" quelle que soit la forme reçue
                const cleanDate = (val) => {
                    if (!val) return null;
                    const str = String(val);
                    return str.includes('T') ? str.split('T')[0] : str;
                };

                const mappedData = coursData.map(c => ({
                    id: c.id,
                    jour: cleanDate(c.jour),
                    heureDebut: parseTime(c.heureDebut || c.HeureDebut),
                    heureFin: parseTime(c.heureFin || c.HeureFin),
                    matiereNom: c.matiereNom || c.MatiereNom || 'Sans matière',
                    matiereId: c.matiereId || c.MatiereId,
                    salleNom: c.salleNom || c.SalleNom || 'Sans salle',
                    salleId: c.salleId || c.SalleId,
                    groupeNom: c.groupeNom || c.GroupeNom || 'Sans groupe',
                    groupeId: c.groupeId || c.GroupeId,
                    enseignantNom: c.enseignantNom || c.EnseignantNom || 'Enseignant',
                    enseignantId: c.enseignantId || c.EnseignantId,
                    // ✅ on privilégie les versions déjà nettoyées par le back (dateDebutStr / dateFinStr)
                    dateDebut: cleanDate(c.dateDebutStr || c.dateDebut || c.DateDebut),
                    dateFin: cleanDate(c.dateFinStr || c.dateFin || c.DateFin),
                    typeCours: c.typeCours || c.TypeCours || 'Cours',
                    session: c.session || c.Session || 'Normale',
                    jourDeLaSemaine: c.jourDeLaSemaine || c.JourDeLaSemaine,
                    isRecurrent: c.isRecurrent || false
                }));
                
                setEmplois(mappedData);
                setFilteredEmplois(mappedData);
                
                const todayDate = new Date();
                todayDate.setHours(0, 0, 0, 0);
                
                const totalHours = calculateTotalHours(mappedData);
                const uniqueGroups = new Set(mappedData.map(c => c.groupeNom)).size;
                const uniqueSalles = new Set(mappedData.map(c => c.salleNom)).size;
                
                const upcomingCourses = mappedData.filter(c => {
                    const dateDebut = c.dateDebut ? new Date(c.dateDebut) : null;
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    return dateDebut && dateDebut >= today;
                }).length;
                
                const pastCourses = mappedData.filter(c => {
                    const dateFin = c.dateFin ? new Date(c.dateFin) : null;
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    return dateFin && dateFin < today;
                }).length;
                
                setStats({
                    totalCourses: mappedData.length,
                    totalHours: totalHours,
                    uniqueGroups: uniqueGroups,
                    uniqueSalles: uniqueSalles,
                    upcomingCourses: upcomingCourses,
                    pastCourses: pastCourses
                });

                setTimeout(() => {
                    loadWeek(mappedData);
                }, 100);
            } else {
                console.warn('⚠️ Aucune donnée reçue de l\'API');
                setEmplois([]);
                setFilteredEmplois([]);
                setWeekCours([]);
            }
        } catch (error) {
            console.error('❌ Erreur chargement emplois:', error);
            
            if (error.response?.status === 401) {
                authService.clearSession();
                setTimeout(() => navigate('/login', { replace: true }), 1500);
            }
            setEmplois([]);
            setFilteredEmplois([]);
            setWeekCours([]);
            toast.error('Erreur lors du chargement de l\'emploi du temps');
        } finally {
            setLoading(false);
        }
    }, [enseignantId, navigate]);

    // ─── CHARGEMENT SEMAINE CORRIGÉ ──────────────────────────────────────────
    const loadWeek = useCallback((coursData = null) => {
        if (!weekStart) {
            console.log('❌ weekStart est null');
            return;
        }
        
        const allWeekDates = getWeekDates(weekStart);
        const startDate = allWeekDates[0];
        const endDate = allWeekDates[4];
        
        if (!startDate || !endDate) {
            console.log('❌ Dates de semaine invalides');
            return;
        }
        
        console.log(`📅 Chargement semaine: ${startDate} -> ${endDate}`);
        
        const data = coursData || emplois;
        
        if (!data || data.length === 0) {
            console.log('⚠️ Aucune donnée disponible pour charger la semaine');
            setWeekCours([]);
            return;
        }
        
        const weekStartDate = new Date(startDate + 'T00:00:00');
        const weekEndDate = new Date(endDate + 'T23:59:59');
        
        console.log(`📅 Semaine du ${weekStartDate.toLocaleDateString('fr-FR')} au ${weekEndDate.toLocaleDateString('fr-FR')}`);
        
        // Filtrer les cours de la semaine
        // Un cours s'affiche si la semaine est >= dateDebut et <= dateFin
        const weekData = [];
        
        data.forEach(c => {
            if (!c.dateDebut) return;
            
            const dateDebut = new Date(c.dateDebut + 'T00:00:00');
            const dateFin = c.dateFin ? new Date(c.dateFin + 'T23:59:59') : null;
            
            // Vérifier que la semaine est après la date de début
            if (dateDebut > weekEndDate) {
                return;
            }
            
            // Vérifier que la semaine est avant la date de fin
            if (dateFin && dateFin < weekStartDate) {
                return;
            }
            
            // Calculer le jour de la semaine du cours (1 = Lundi, 2 = Mardi, ...)
            const jourDeLaSemaine = c.jourDeLaSemaine || 1;
            
            // Trouver la date exacte du cours dans la semaine
            const jourIndex = jourDeLaSemaine - 1; // 0 = Lundi, 1 = Mardi, ...
            if (jourIndex >= 0 && jourIndex < allWeekDates.length) {
                const dateCours = new Date(allWeekDates[jourIndex] + 'T00:00:00');
                
                // Vérifier que le cours est actif pour cette date
                if (dateCours < dateDebut) {
                    return;
                }
                if (dateFin && dateCours > dateFin) {
                    return;
                }
                
                // Créer une copie du cours avec la nouvelle date
                const coursCopy = {
                    ...c,
                    jour: allWeekDates[jourIndex]
                };
                weekData.push(coursCopy);
            }
        });
        
        console.log(`📊 ${weekData.length} cours trouvés pour la semaine`);
        
        // Trier les cours par jour et heure
        weekData.sort((a, b) => {
            if (a.jour !== b.jour) {
                return (a.jour || '').localeCompare(b.jour || '');
            }
            const timeA = toMin(parseTime(a.heureDebut));
            const timeB = toMin(parseTime(b.heureDebut));
            return timeA - timeB;
        });
        
        setWeekCours(weekData);
        
        if (viewMode === 'liste') {
            applyFilters(weekData);
        }
    }, [weekStart, emplois, viewMode]);

    // ─── FILTRES ──────────────────────────────────────────────────────────────
    const applyFilters = useCallback((dataSource = null) => {
        const source = dataSource || emplois;
        let filtered = [...source];
        
        if (!showAll && selectedDate) {
            filtered = filtered.filter(c => {
                const jourDate = c.jour?.split('T')[0] || c.jour;
                return jourDate === selectedDate;
            });
        }
        
        if (searchTerm) {
            const t = searchTerm.toLowerCase();
            filtered = filtered.filter(c =>
                c.matiereNom?.toLowerCase().includes(t) ||
                c.salleNom?.toLowerCase().includes(t) ||
                c.groupeNom?.toLowerCase().includes(t) ||
                c.enseignantNom?.toLowerCase().includes(t)
            );
        }
        
        filtered.sort((a, b) => {
            if (a.jour !== b.jour) {
                return (a.jour || '').localeCompare(b.jour || '');
            }
            const timeA = toMin(parseTime(a.heureDebut));
            const timeB = toMin(parseTime(b.heureDebut));
            return timeA - timeB;
        });
        
        setFilteredEmplois(filtered);
    }, [emplois, showAll, selectedDate, searchTerm]);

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

    // ─── HANDLERS ────────────────────────────────────────────────────────────
    const previousWeek = () => {
        const d = new Date(weekStart + 'T12:00:00');
        if (isNaN(d.getTime())) {
            console.error('❌ Date weekStart invalide:', weekStart);
            return;
        }
        d.setDate(d.getDate() - 7);
        const newWeekStart = d.toISOString().split('T')[0];
        console.log(`⬅️ Semaine précédente: ${newWeekStart}`);
        setWeekStart(newWeekStart);
    };

    const nextWeek = () => {
        const d = new Date(weekStart + 'T12:00:00');
        if (isNaN(d.getTime())) {
            console.error('❌ Date weekStart invalide:', weekStart);
            return;
        }
        d.setDate(d.getDate() + 7);
        const newWeekStart = d.toISOString().split('T')[0];
        console.log(`➡️ Semaine suivante: ${newWeekStart}`);
        setWeekStart(newWeekStart);
    };

    const goToCurrentWeek = () => {
        const today = new Date().toISOString().split('T')[0];
        const newWeekStart = getMondayFromDate(today);
        console.log(`🏠 Retour à la semaine actuelle: ${newWeekStart}`);
        setWeekStart(newWeekStart);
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
        const dataToExport = viewMode === 'semaine' ? weekCours : filteredEmplois;
        const csv = [
            ['Date', 'Jour', 'Heure Début', 'Heure Fin', 'Matière', 'Salle', 'Groupe'],
            ...dataToExport.map(e => {
                const dateObj = new Date(e.jour + 'T12:00:00');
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

    const toggleShowAll = () => {
        const newShowAll = !showAll;
        setShowAll(newShowAll);
        if (newShowAll) {
            setSelectedDate('');
        }
        setTimeout(() => applyFilters(), 100);
    };

    const showAllCours = () => {
        setShowAll(true);
        setSelectedDate('');
        setSearchTerm('');
        setTimeout(() => applyFilters(), 100);
    };

    // ─── EFFETS ──────────────────────────────────────────────────────────────
    useEffect(() => {
        if (enseignantId) {
            loadEmplois();
        }
    }, [enseignantId, loadEmplois]);

    useEffect(() => {
        if (viewMode === 'semaine' && weekStart && emplois.length > 0) {
            console.log(`🔄 Rechargement de la semaine: ${weekStart}`);
            loadWeek();
        }
    }, [weekStart, loadWeek]);

    useEffect(() => {
        if (viewMode === 'semaine' && weekStart && emplois.length > 0) {
            loadWeek();
        } else if (viewMode === 'liste') {
            applyFilters();
        }
    }, [viewMode, weekStart, loadWeek, applyFilters]);

    useEffect(() => {
        if (viewMode === 'liste') {
            applyFilters();
        }
    }, [selectedDate, searchTerm, showAll, applyFilters]);

    // ─── RENDU VUE SEMAINE ──────────────────────────────────────────────────
    const renderWeekView = () => {
        const displayDates = getWeekDates(weekStart);
        const today = new Date().toISOString().split('T')[0];
        const occupied = {};
        const coursSemaine = weekCours || [];

        if (coursSemaine.length === 0) {
            return (
                <div style={styles.gridWrapper}>
                    <div style={styles.weekNav}>
                        <button style={styles.navBtn} onClick={previousWeek}>
                            <FontAwesomeIcon icon={faChevronLeft} /> Semaine prec.
                        </button>
                        <button 
                            style={{ ...styles.navBtn, background: C.navy, color: C.sky, border: 'none' }} 
                            onClick={goToCurrentWeek}
                        >
                            Aujourd'hui
                        </button>
                        <button style={styles.navBtn} onClick={nextWeek}>
                            Semaine suiv. <FontAwesomeIcon icon={faChevronRight} />
                        </button>
                        <span style={styles.weekLabel}>
                            Semaine du {formatWeekRange(weekStart)}
                            <span style={{ fontSize: '0.8rem', color: C.textMuted, marginLeft: '12px' }}>
                                (Aucun cours)
                            </span>
                        </span>
                    </div>
                    <div style={styles.emptyState}>
                        <FontAwesomeIcon icon={faCalendarAlt} style={styles.emptyIcon} />
                        <h3 style={styles.emptyTitle}>Aucun cours cette semaine</h3>
                        <p style={styles.emptyText}>
                            Aucun cours n'est planifié pour cette période.
                        </p>
                        {emplois.length > 0 && (
                            <p style={{ color: C.muted, fontSize: '0.85rem', marginTop: '10px' }}>
                                Vous avez {emplois.length} cours au total
                            </p>
                        )}
                    </div>
                </div>
            );
        }

        return (
            <div style={styles.gridWrapper}>
                <div style={styles.weekNav}>
                    <button style={styles.navBtn} onClick={previousWeek}>
                        <FontAwesomeIcon icon={faChevronLeft} /> Semaine prec.
                    </button>
                    <button 
                        style={{ ...styles.navBtn, background: C.navy, color: C.sky, border: 'none' }} 
                        onClick={goToCurrentWeek}
                    >
                        Aujourd'hui
                    </button>
                    <button style={styles.navBtn} onClick={nextWeek}>
                        Semaine suiv. <FontAwesomeIcon icon={faChevronRight} />
                    </button>
                    <span style={styles.weekLabel}>
                        Semaine du {formatWeekRange(weekStart)}
                        <span style={{ fontSize: '0.8rem', color: C.textMuted, marginLeft: '12px' }}>
                            ({coursSemaine.length} cours)
                        </span>
                    </span>
                </div>

                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.thHeure}>Horaires</th>
                            {displayDates.map((date, i) => {
                                const jourSemaine = JOURS_SEMAINE[i];
                                const isTodayDate = date === today;
                                const hasCours = coursSemaine.some(c => c.jour === date);
                                return (
                                    <th key={date} style={{
                                        ...styles.thJour(isTodayDate),
                                        borderBottom: hasCours ? `3px solid ${C.sky}` : `1px solid ${C.border}`
                                    }}>
                                        <div style={{ fontSize: '1rem', fontWeight: '800' }}>{jourSemaine}</div>
                                        <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>{formatDayHeader(date)}</div>
                                        {hasCours && (
                                            <div style={{ fontSize: '0.6rem', color: C.sky, marginTop: '2px' }}>
                                                <FontAwesomeIcon icon={faCheckCircle} /> Cours
                                            </div>
                                        )}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {SLOTS.map((slot, slotIdx) => {
                            const slotMin = toMin(slot.start);
                            const nextSlotMin = slotMin + 60;
                            return (
                                <tr key={slotIdx} style={{ height: `${ROW_HEIGHT}px` }}>
                                    <td style={styles.tdHeure}>{slot.label}</td>
                                    {displayDates.map((date, dayIdx) => {
                                        const cellKey = `${dayIdx}-${slotIdx}`;
                                        
                                        if (occupied[cellKey]) {
                                            return null;
                                        }

                                        const coursIci = coursSemaine.find(c => {
                                            if (!c || !c.jour) return false;
                                            const cDate = c.jour.split('T')[0] || c.jour;
                                            const cStart = toMin(parseTime(c.heureDebut));
                                            return cDate === date && cStart >= slotMin && cStart < nextSlotMin;
                                        });

                                        if (!coursIci) {
                                            return <td key={`${date}-${slotIdx}`} style={styles.tdCell} />;
                                        }

                                        const startMin = toMin(parseTime(coursIci.heureDebut));
                                        const endMin = toMin(parseTime(coursIci.heureFin));
                                        const durationH = Math.max(1, Math.round((endMin - startMin) / 60));
                                        
                                        for (let k = 1; k < durationH; k++) {
                                            occupied[`${dayIdx}-${slotIdx + k}`] = true;
                                        }

                                        const color = getCouleurMatiere(coursIci.matiereNom);
                                        const estActif = !coursIci.dateFin || new Date(coursIci.dateFin) >= new Date();
                                        const blockHeight = durationH * ROW_HEIGHT - 8;

                                        return (
                                            <td
                                                key={`${date}-${slotIdx}`}
                                                rowSpan={durationH}
                                                style={{
                                                    ...styles.tdCell,
                                                    padding: '3px',
                                                    verticalAlign: 'middle',
                                                    height: `${blockHeight}px`,
                                                    minHeight: `${blockHeight}px`,
                                                    maxHeight: `${blockHeight}px`,
                                                    border: `1px solid ${C.border}`,
                                                    backgroundColor: 'white',
                                                    position: 'relative',
                                                }}
                                                onMouseEnter={() => setHoveredId(coursIci.id)}
                                                onMouseLeave={() => setHoveredId(null)}
                                            >
                                                <div style={{
                                                    background: color,
                                                    borderRadius: '8px',
                                                    padding: durationH === 1 ? '4px 6px' : '6px 8px',
                                                    color: 'white',
                                                    height: `${blockHeight - 4}px`,
                                                    minHeight: `${blockHeight - 4}px`,
                                                    maxHeight: `${blockHeight - 4}px`,
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    justifyContent: 'center',
                                                    alignItems: 'center',
                                                    textAlign: 'center',
                                                    gap: '1px',
                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                                    borderLeft: estActif ? '4px solid rgba(255,255,255,0.3)' : '4px solid #ffc107',
                                                    opacity: estActif ? 1 : 0.6,
                                                    overflow: 'hidden',
                                                    width: '100%',
                                                    boxSizing: 'border-box',
                                                    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                                                    transform: hoveredId === coursIci.id ? 'scale(1.01)' : 'scale(1)',
                                                    boxShadow: hoveredId === coursIci.id ? '0 4px 12px rgba(0,0,0,0.15)' : '0 2px 8px rgba(0,0,0,0.1)',
                                                    fontSize: durationH === 1 ? '0.7rem' : '0.8rem',
                                                }}>
                                                    <div style={{
                                                        fontWeight: '700',
                                                        fontSize: durationH === 1 ? '0.75rem' : '0.9rem',
                                                        lineHeight: '1.2',
                                                        textAlign: 'center',
                                                        wordBreak: 'break-word',
                                                        width: '100%',
                                                        display: '-webkit-box',
                                                        WebkitLineClamp: durationH === 1 ? 1 : 2,
                                                        WebkitBoxOrient: 'vertical',
                                                        overflow: 'hidden',
                                                    }}>
                                                        {coursIci.matiereNom || 'Sans matière'}
                                                    </div>

                                                    <div style={{
                                                        opacity: 0.9,
                                                        fontSize: durationH === 1 ? '0.6rem' : '0.7rem',
                                                        fontWeight: '500',
                                                        lineHeight: '1.2',
                                                        textAlign: 'center',
                                                        width: '100%',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '3px',
                                                        whiteSpace: 'nowrap',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                    }}>
                                                        <FontAwesomeIcon icon={faDoorOpen} style={{ fontSize: '0.55rem' }} />
                                                        {coursIci.salleNom || 'Sans salle'}
                                                    </div>

                                                    <div style={{
                                                        opacity: 0.85,
                                                        fontSize: durationH === 1 ? '0.55rem' : '0.65rem',
                                                        fontWeight: '500',
                                                        lineHeight: '1.2',
                                                        textAlign: 'center',
                                                        width: '100%',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '3px',
                                                        whiteSpace: 'nowrap',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                    }}>
                                                        <FontAwesomeIcon icon={faUsers} style={{ fontSize: '0.5rem' }} />
                                                        {coursIci.groupeNom || 'Sans groupe'}
                                                    </div>

                                                    {durationH > 1 && coursIci.heureDebut && coursIci.heureFin && (
                                                        <div style={{
                                                            fontSize: '0.55rem',
                                                            opacity: 0.8,
                                                            marginTop: '1px',
                                                            textAlign: 'center',
                                                            width: '100%',
                                                            fontWeight: '500',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            gap: '4px',
                                                        }}>
                                                            <FontAwesomeIcon icon={faClock} style={{ fontSize: '0.5rem' }} />
                                                            {parseTime(coursIci.heureDebut)} - {parseTime(coursIci.heureFin)}
                                                        </div>
                                                    )}

                                                    {coursIci.dateFin && (
                                                        <div style={{
                                                            fontSize: '0.5rem',
                                                            opacity: 0.7,
                                                            marginTop: '1px',
                                                            textAlign: 'center',
                                                            width: '100%',
                                                        }}>
                                                            Fin: {new Date(coursIci.dateFin).toLocaleDateString('fr-FR')}
                                                        </div>
                                                    )}
                                                    {!coursIci.dateFin && (
                                                        <div style={{
                                                            fontSize: '0.5rem',
                                                            opacity: 0.7,
                                                            marginTop: '1px',
                                                            textAlign: 'center',
                                                            width: '100%',
                                                            color: '#4caf50',
                                                        }}>
                                                            ● Actif
                                                        </div>
                                                    )}
                                                    
                                                    <div style={{
                                                        fontSize: '0.45rem',
                                                        opacity: 0.6,
                                                        marginTop: '1px',
                                                        textAlign: 'center',
                                                        width: '100%',
                                                    }}>
                                                        {coursIci.dateDebut && `Début: ${new Date(coursIci.dateDebut).toLocaleDateString('fr-FR')}`}
                                                    </div>
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        );
    };

    // ─── RENDU VUE LISTE ──────────────────────────────────────────────────
    const renderListView = () => {
        const coursToDisplay = filteredEmplois;

        return (
            <>
                <div style={styles.toolbar}>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <input 
                            type="date" 
                            value={selectedDate} 
                            onChange={e => {
                                setSelectedDate(e.target.value);
                                if (e.target.value) {
                                    setShowAll(false);
                                }
                            }} 
                            style={styles.dateInput} 
                        />
                        <button 
                            onClick={() => {
                                setShowAll(false);
                                if (selectedDate) {
                                    applyFilters();
                                } else {
                                    toast.warning('Veuillez sélectionner une date');
                                }
                            }} 
                            style={styles.btn(C.navy)}
                        >
                            <FontAwesomeIcon icon={faFilter} /> Filtrer
                        </button>
                        <button onClick={showAllCours} style={styles.btn('white')}>
                            <FontAwesomeIcon icon={faTimes} /> Tout afficher                        </button>
                        <button 
                            onClick={toggleShowAll} 
                            style={styles.btn(showAll ? C.success : 'white')}
                        >
                            <FontAwesomeIcon icon={showAll ? faEye : faEyeSlash} />
                            {showAll ? 'Tous les cours' : 'Cours du jour'}
                        </button>
                    </div>
                    <input 
                        type="text" 
                        placeholder="Rechercher par matière, salle, groupe..." 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                        style={styles.searchInput} 
                    />
                </div>

                <h3 style={styles.sectionTitle}>
                    <FontAwesomeIcon icon={faCalendarAlt} /> 
                    {showAll ? 'Tous les cours' : (selectedDate ? `Cours du ${formatDateLong(selectedDate)}` : 'Cours du jour')}
                    <span style={{ fontSize: '0.8rem', fontWeight: '400', color: C.textMuted, marginLeft: '8px' }}>
                        ({coursToDisplay.length} cours affichés)
                    </span>
                </h3>

                {coursToDisplay.length === 0 ? (
                    <div style={styles.emptyState}>
                        <FontAwesomeIcon icon={faCalendarAlt} style={styles.emptyIcon} />
                        <h3 style={styles.emptyTitle}>
                            {showAll ? 'Aucun cours disponible' : 'Aucun cours planifié ce jour'}
                        </h3>
                        <p style={styles.emptyText}>
                            {showAll 
                                ? 'Aucun cours n\'est assigné à cet enseignant' 
                                : 'Aucun cours n\'est prévu pour cette date'}
                        </p>
                    </div>
                ) : (
                    <div style={styles.coursGrid}>
                        {coursToDisplay.map((c, idx) => {
                            const estActif = !c.dateFin || new Date(c.dateFin) >= new Date();
                            const color = getCouleurMatiere(c.matiereNom);
                            return (
                                <div key={c.id || idx} style={{ ...styles.coursCard, opacity: estActif ? 1 : 0.75 }} className="cours-card">
                                    <div style={styles.cardHeader(color)}>
                                        <span style={{ fontWeight: '700' }}>
                                            <FontAwesomeIcon icon={faClock} style={{ marginRight: '6px' }} />
                                            {parseTime(c.heureDebut)} – {parseTime(c.heureFin)}
                                        </span>
                                        <div>
                                            {!estActif && (
                                                <span style={{ marginRight: '8px', fontSize: '0.65rem', background: '#ffc107', color: '#000', padding: '2px 8px', borderRadius: '6px', fontWeight: '700' }}>
                                                    Terminé
                                                </span>
                                            )}
                                            {estActif && !c.dateFin && (
                                                <span style={{ fontSize: '0.65rem', background: '#22c55e', color: '#fff', padding: '2px 8px', borderRadius: '6px', fontWeight: '700' }}>
                                                    Actif
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div style={styles.cardBody}>
                                        <h3 style={styles.coursTitle}>{c.matiereNom}</h3>
                                        <div style={styles.infoItem}>
                                            <FontAwesomeIcon icon={faCalendarAlt} />
                                            Date : <strong style={styles.infoStrong}>{formatDate(c.jour)}</strong>
                                            <span style={{ marginLeft: '8px', color: C.muted, fontSize: '0.78rem' }}>
                                                ({getJourSemaine(c.jour)})
                                            </span>
                                        </div>
                                        <div style={styles.infoItem}>
                                            <FontAwesomeIcon icon={faDoorOpen} />
                                            Salle : <strong style={styles.infoStrong}>{c.salleNom}</strong>
                                        </div>
                                        <div style={styles.infoItem}>
                                            <FontAwesomeIcon icon={faUsers} />
                                            Groupe : <strong style={styles.infoStrong}>{c.groupeNom}</strong>
                                        </div>
                                        <div style={styles.infoItem}>
                                            <FontAwesomeIcon icon={faCalendarWeek} />
                                            Début : <strong style={styles.infoStrong}>{formatDate(c.dateDebut)}</strong>
                                            {c.dateFin && (
                                                <span style={{ marginLeft: '8px', color: C.danger }}>
                                                    → Fin : <strong>{formatDate(c.dateFin)}</strong>
                                                </span>
                                            )}
                                            {!c.dateFin && (
                                                <span style={{ marginLeft: '8px', color: C.success, fontSize: '0.78rem' }}>
                                                    <FontAwesomeIcon icon={faCheckCircle} /> Actif
                                                </span>
                                            )}
                                        </div>
                                        {/* Indicateur de récurrence */}
                                        <div style={{ ...styles.infoItem, color: C.info, marginTop: '8px', paddingTop: '8px', borderTop: `1px dashed ${C.border}` }}>
                                            <FontAwesomeIcon icon={faSyncAlt} />
                                            <span style={{ fontSize: '0.85rem' }}>
                                                Cours récurrent : <strong>chaque {getJourSemaine(c.dateDebut)}</strong>
                                                {c.dateFin && ` jusqu'au ${formatDate(c.dateFin)}`}
                                                {!c.dateFin && ' (sans date de fin)'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </>
        );
    };

    // ─── RENDU PRINCIPAL ──────────────────────────────────────────────────
    if (loading && emplois.length === 0) {
        return (
            <div style={styles.container}>
                <div style={styles.loadingContainer}>
                    <FontAwesomeIcon icon={faSpinner} spin style={styles.spinner} />
                    <p style={{ color: C.muted, fontSize: '1rem' }}>Chargement de votre emploi du temps...</p>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <style>
                {`
                    @keyframes spin { to { transform: rotate(360deg); } }
                    @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                    @keyframes fadeIn { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
                    .card-hover:hover { transform: translateY(-3px); box-shadow: 0 8px 30px rgba(13,27,75,0.12) !important; }
                    .btn-hover:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(13,27,75,0.2) !important; }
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

            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>
                        <FontAwesomeIcon icon={faChalkboardTeacher} style={{ color: C.sky }} />
                        Mon Emploi du Temps
                    </h1>
                    <p style={styles.subtitle}>
                        <FontAwesomeIcon icon={faUserGraduate} style={{ marginRight: '6px' }} />
                        {enseignantInfo 
                            ? `${enseignantInfo.titre || ''} ${enseignantInfo.nom || ''} ${enseignantInfo.prenom || ''}` 
                            : username || userEmail || 'Enseignant'}
                    </p>
                </div>
                <div style={styles.headerBtns} className="no-print">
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

            <div style={styles.viewToggle} className="no-print">
                <button 
                    style={styles.toggleBtn(viewMode === 'semaine')} 
                    onClick={() => setViewMode('semaine')}
                    className="toggle-btn"
                >
                    <FontAwesomeIcon icon={faTable} /> Vue semaine
                </button>
                <button 
                    style={styles.toggleBtn(viewMode === 'liste')} 
                    onClick={() => setViewMode('liste')}
                    className="toggle-btn"
                >
                    <FontAwesomeIcon icon={faList} /> Vue liste
                </button>
            </div>

            {viewMode === 'semaine' ? renderWeekView() : renderListView()}
        </div>
    );
};

export default DashboardEnseignant;