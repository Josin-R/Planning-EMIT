// pages/Scolarite/Dashboard.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faDoorOpen, faChalkboardTeacher, faUsers, faBook, 
    faCalendarAlt, faSpinner, faTachometerAlt, faClock,
    faUserGraduate, faChartLine, faCog, faSignOutAlt,
    faExclamationTriangle, faBuilding, faArrowRight,
    faCalendarWeek, faChartBar, faPieChart, faList,
    faDownload, faPrint, faSync, faUserPlus, faFileAlt,
    faCheckCircle, faTimesCircle, faHourglassHalf,
    faGraduationCap, faSchool, faUser, faEnvelope,faInfoCircle,
    faPhone, faMapMarkerAlt, faUserCheck, faUsersCog,
    faChartPie, faBarChart, faLineChart, faDonutChart
} from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import authService from '../../services/authService';
import toast from 'react-hot-toast';

// ─── COULEURS EMIT ──────────────────────────────────────────────────────────
const C = {
    navy:       '#0D1B4B',
    navyDark:   '#081236',
    navyLight:  '#1A3060',
    sky:        '#89C4E1',
    skyDark:    '#5aaacf',
    skyLight:   '#b8dff0',
    white:      '#FFFFFF',
    bgPage:     '#F0F6FC',
    textMuted:  '#7A9BBD',
    borderLight:'rgba(137,196,225,0.15)',
    danger:     '#ef4444',
    success:    '#22c55e',
    warning:    '#ffc107',
    info:       '#03a9f4',
    border:     '#C8DFF0',
};

const COLORS = ['#4361ee', '#4caf50', '#ff9800', '#9c27b0', '#f44336', '#00bcd4', '#8bc34a', '#e91e63'];

const Dashboard = () => {
    const [stats, setStats] = useState({ 
        salles: 0, 
        enseignants: 0, 
        groupes: 0, 
        matieres: 0, 
        cours: 0,
        examens: 0,
        demandesEnAttente: 0,
        demandesTraitees: 0,
        utilisateurs: 0
    });
    const [chartsData, setChartsData] = useState(null);
    const [recentActivity, setRecentActivity] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingCharts, setLoadingCharts] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const navigate = useNavigate();
    
    const username = authService.getUsername();
    const role = authService.getRole();
    const isAuthenticated = authService.isAuthenticated();

    // Vérification d'authentification
    useEffect(() => {
        if (!isAuthenticated) {
            toast.error('Veuillez vous connecter');
            navigate('/login', { replace: true });
            return;
        }
        
        if (role !== 'scolarite') {
            toast.error('Accès non autorisé - Espace scolarité uniquement');
            if (role === 'enseignant') {
                navigate('/enseignant', { replace: true });
            } else {
                navigate('/login', { replace: true });
            }
            return;
        }
        
        loadStats();
        loadChartsData();
        loadRecentActivity();
    }, [isAuthenticated, role, navigate]);

    const loadStats = async () => {
        setLoading(true);
        setError(null);
        
        try {
            const response = await api.get('/Dashboard/stats');
            
            if (response.data && response.data.success) {
                setStats(response.data.data);
            } else {
                const errorMsg = response.data?.message || 'Erreur chargement des statistiques';
                setError(errorMsg);
                toast.error(errorMsg);
            }
        } catch (error) {
            console.error('Erreur chargement stats:', error);
            
            if (error.response?.status === 401) {
                const errorMsg = 'Session expirée, veuillez vous reconnecter';
                setError(errorMsg);
                toast.error(errorMsg);
                authService.clearSession();
                setTimeout(() => {
                    navigate('/login', { replace: true });
                }, 1500);
            } else if (error.response?.status === 403) {
                const errorMsg = 'Accès non autorisé';
                setError(errorMsg);
                toast.error(errorMsg);
                setTimeout(() => {
                    navigate('/login', { replace: true });
                }, 1500);
            } else {
                const errorMsg = 'Erreur de connexion au serveur';
                setError(errorMsg);
                toast.error(errorMsg);
            }
        } finally {
            setLoading(false);
        }
    };

    const loadChartsData = async () => {
        setLoadingCharts(true);
        try {
            const response = await api.get('/Dashboard/charts');
            if (response.data && response.data.success) {
                setChartsData(response.data.data);
            }
        } catch (error) {
            console.error('Erreur chargement graphiques:', error);
        } finally {
            setLoadingCharts(false);
        }
    };

    const loadRecentActivity = async () => {
        try {
            const response = await api.get('/Dashboard/recent-activity');
            if (response.data && response.data.success) {
                setRecentActivity(response.data.data || []);
            }
        } catch (error) {
            console.error('Erreur chargement activité récente:', error);
        }
    };

    const handleNavigate = (path) => {
        navigate(path);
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
        toast.success('Exportation en cours...');
    };

    const refreshData = async () => {
        await loadStats();
        await loadChartsData();
        await loadRecentActivity();
        toast.success('Données actualisées');
    };

    // Styles
    const styles = {
        container: { 
            padding: '24px', 
            maxWidth: '1500px', 
            margin: '0 auto', 
            fontFamily: 'Segoe UI, sans-serif', 
            animation: 'fadeInUp 0.6s ease both' 
        },
        header: { 
            background: 'white', 
            border: `1px solid ${C.border}`, 
            borderRadius: '24px', 
            padding: '28px 32px', 
            marginBottom: '32px', 
            boxShadow: '0 8px 30px rgba(13,27,75,0.05)' 
        },
        headerContent: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px'
        },
        title: { 
            color: C.navy, 
            fontSize: '2rem', 
            marginBottom: '8px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px', 
            fontWeight: '800', 
            letterSpacing: '-0.5px' 
        },
        subtitle: { 
            color: C.textMuted, 
            fontSize: '0.95rem' 
        },
        dateBadge: { 
            background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navyLight} 100%)`,
            padding: '10px 20px', 
            borderRadius: '30px', 
            color: 'white', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '10px',
            fontSize: '0.85rem',
            fontWeight: '600',
            boxShadow: '0 4px 12px rgba(13,27,75,0.15)'
        },
        headerActions: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
        actionBtn: (bg = 'white', color = null) => ({
            padding: '10px 18px',
            background: bg,
            color: color || (bg === 'white' ? C.navy : 'white'),
            border: bg === 'white' ? `2px solid ${C.border}` : 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: '600',
            fontSize: '0.88rem',
            transition: 'all 0.3s ease',
            boxShadow: bg === 'white' ? 'none' : '0 4px 12px rgba(13,27,75,0.15)',
        }),
        tabs: {
            display: 'flex',
            gap: '8px',
            marginBottom: '24px',
            flexWrap: 'wrap',
            background: 'white',
            padding: '8px',
            borderRadius: '16px',
            border: `1px solid ${C.border}`
        },
        tabBtn: (active) => ({
            padding: '10px 20px',
            borderRadius: '10px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.85rem',
            transition: 'all 0.3s ease',
            background: active ? `linear-gradient(135deg, ${C.navy} 0%, ${C.navyLight} 100%)` : 'transparent',
            color: active ? 'white' : C.navy,
            boxShadow: active ? '0 4px 12px rgba(13,27,75,0.15)' : 'none'
        }),
        statsGrid: { 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '16px', 
            marginBottom: '24px' 
        },
        statCard: { 
            background: 'white', 
            border: `1px solid ${C.border}`, 
            borderRadius: '16px', 
            padding: '18px 20px', 
            transition: 'all 0.3s ease', 
            cursor: 'pointer',
            boxShadow: '0 2px 12px rgba(13,27,75,0.03)',
            position: 'relative',
            overflow: 'hidden'
        },
        statIconWrapper: { 
            width: '44px', 
            height: '44px', 
            borderRadius: '12px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            fontSize: '1.2rem',
            marginBottom: '10px'
        },
        statNumber: { 
            fontSize: '1.6rem', 
            fontWeight: '800', 
            color: C.navy, 
            margin: 0,
            letterSpacing: '-0.5px'
        },
        statLabel: { 
            color: C.textMuted, 
            fontSize: '0.75rem', 
            marginTop: '4px',
            fontWeight: '500'
        },
        infoGrid: { 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
            gap: '20px',
            marginBottom: '24px'
        },
        card: { 
            background: 'white', 
            border: `1px solid ${C.border}`, 
            borderRadius: '16px', 
            padding: '20px 24px',
            boxShadow: '0 2px 12px rgba(13,27,75,0.03)'
        },
        cardTitle: { 
            color: C.navy, 
            marginBottom: '16px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '10px', 
            fontSize: '1.1rem', 
            fontWeight: '700' 
        },
        button: { 
            background: '#F8FAFC', 
            color: C.navy, 
            border: `2px solid ${C.border}`, 
            padding: '10px 14px', 
            borderRadius: '10px', 
            cursor: 'pointer', 
            textAlign: 'left', 
            transition: 'all 0.3s ease', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '10px', 
            width: '100%',
            fontWeight: '600',
            fontSize: '0.85rem'
        },
        text: { 
            color: C.textMuted, 
            lineHeight: '1.6',
            fontSize: '0.9rem'
        },
        list: { 
            color: C.textMuted, 
            marginTop: '12px', 
            paddingLeft: '20px' 
        },
        listItem: { 
            marginBottom: '6px',
            fontSize: '0.85rem'
        },
        loadingContainer: { 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '400px' 
        },
        spinner: { 
            fontSize: '40px', 
            color: C.navy, 
            animation: 'spin 1s linear infinite' 
        },
        loadingText: { 
            marginTop: '16px', 
            color: C.textMuted 
        },
        errorContainer: { 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '400px', 
            textAlign: 'center' 
        },
        errorIcon: { 
            fontSize: '40px', 
            color: C.danger, 
            marginBottom: '16px' 
        },
        errorTitle: { 
            color: C.danger, 
            fontSize: '1.2rem', 
            marginBottom: '8px', 
            fontWeight: '700' 
        },
        errorText: { 
            color: C.textMuted, 
            marginBottom: '16px' 
        },
        retryButton: { 
            background: C.navy, 
            color: 'white', 
            border: 'none', 
            padding: '10px 24px', 
            borderRadius: '12px', 
            cursor: 'pointer', 
            fontWeight: '600',
            transition: 'all 0.3s ease'
        },
        infoPanel: { 
            marginTop: '16px', 
            padding: '14px 18px', 
            background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navyLight} 100%)`, 
            borderRadius: '12px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px' 
        },
        infoPanelText: { 
            color: 'white', 
            fontSize: '0.82rem', 
            fontWeight: '500' 
        },
        // ─── GRAPHIQUES ──────────────────────────────────────────────────────
        chartContainer: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '20px',
            marginBottom: '24px'
        },
        chartCard: {
            background: 'white',
            border: `1px solid ${C.border}`,
            borderRadius: '16px',
            padding: '20px 24px',
            boxShadow: '0 2px 12px rgba(13,27,75,0.03)'
        },
        chartTitle: {
            color: C.navy,
            fontSize: '0.95rem',
            fontWeight: '700',
            marginBottom: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        },
        barContainer: {
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
        },
        barItem: {
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
        },
        barLabel: {
            minWidth: '100px',
            fontSize: '0.75rem',
            color: C.textMuted,
            fontWeight: '500'
        },
        barWrapper: {
            flex: 1,
            height: '22px',
            background: '#F0F6FC',
            borderRadius: '10px',
            overflow: 'hidden',
            position: 'relative'
        },
        barFill: (width, color) => ({
            height: '100%',
            width: `${Math.min(width, 100)}%`,
            background: `linear-gradient(90deg, ${color}, ${color}dd)`,
            borderRadius: '10px',
            transition: 'width 1s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: '8px',
            fontSize: '0.65rem',
            fontWeight: '600',
            color: 'white',
            minWidth: '30px'
        }),
        pieContainer: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '10px 0',
            flexWrap: 'wrap',
            gap: '20px'
        },
        pieWrapper: {
            position: 'relative',
            width: '160px',
            height: '160px',
            borderRadius: '50%',
            overflow: 'hidden',
            background: '#f0f0f0'
        },
        pieSegment: (percentage, color, rotation) => ({
            position: 'absolute',
            inset: 0,
            background: `conic-gradient(${color} 0% ${percentage}%, transparent ${percentage}% 100%)`,
            transform: `rotate(${rotation}deg)`,
            borderRadius: '50%'
        }),
        legend: {
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            marginTop: '12px',
            justifyContent: 'center'
        },
        legendItem: {
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '0.75rem',
            color: C.textMuted
        },
        legendDot: (color) => ({
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: color
        }),
        activityList: {
            maxHeight: '300px',
            overflowY: 'auto'
        },
        activityItem: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 0',
            borderBottom: `1px solid ${C.border}`
        },
        activityIcon: (color) => ({
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: `${color}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: color
        }),
        activityContent: {
            flex: 1
        },
        activityTitle: {
            fontSize: '0.85rem',
            fontWeight: '600',
            color: C.navy
        },
        activitySubtitle: {
            fontSize: '0.75rem',
            color: C.textMuted
        },
        activityBadge: (color) => ({
            padding: '2px 10px',
            borderRadius: '12px',
            fontSize: '0.65rem',
            fontWeight: '600',
            background: `${color}15`,
            color: color
        })
    };

    const getStatIconColor = (color) => {
        const colors = {
            '#4361ee': C.navy,
            '#4caf50': '#16A34A',
            '#ff9800': '#EA580C',
            '#9c27b0': '#7C3AED',
            '#f44336': C.danger,
            '#00bcd4': '#0891B2',
            '#8bc34a': '#65A30D',
            '#e91e63': '#BE185D'
        };
        return colors[color] || C.navy;
    };

    const getStatIconBg = (color) => {
        const bgColors = {
            '#4361ee': 'rgba(13,27,75,0.08)',
            '#4caf50': 'rgba(22,163,74,0.08)',
            '#ff9800': 'rgba(234,88,12,0.08)',
            '#9c27b0': 'rgba(124,58,237,0.08)',
            '#f44336': 'rgba(239,68,68,0.08)',
            '#00bcd4': 'rgba(8,145,178,0.08)',
            '#8bc34a': 'rgba(101,163,13,0.08)',
            '#e91e63': 'rgba(190,24,93,0.08)'
        };
        return bgColors[color] || 'rgba(13,27,75,0.08)';
    };

    const StatCard = ({ icon, value, label, color, onClick, badge }) => {
        const [isHovered, setIsHovered] = useState(false);
        const statColor = getStatIconColor(color);
        const bgColor = getStatIconBg(color);

        return (
            <div 
                style={{ 
                    ...styles.statCard,
                    borderColor: isHovered ? statColor : C.border,
                    transform: isHovered && onClick ? 'translateY(-2px)' : 'translateY(0)',
                    boxShadow: isHovered ? '0 8px 24px rgba(13,27,75,0.08)' : '0 2px 12px rgba(13,27,75,0.03)'
                }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onClick={onClick}
            >
                <div style={{ ...styles.statIconWrapper, background: bgColor, color: statColor }}>
                    <FontAwesomeIcon icon={icon} />
                </div>
                <div>
                    <div style={styles.statNumber}>{value}</div>
                    <div style={styles.statLabel}>{label}</div>
                    {badge && (
                        <div style={{ 
                            marginTop: '4px',
                            fontSize: '0.6rem',
                            fontWeight: '600',
                            color: badge.color,
                            background: `${badge.color}15`,
                            padding: '2px 8px',
                            borderRadius: '10px',
                            display: 'inline-block'
                        }}>
                            {badge.text}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const ActionButton = ({ icon, label, color, onClick }) => {
        const [isHovered, setIsHovered] = useState(false);
        const actionColor = getStatIconColor(color);

        return (
            <button 
                onClick={onClick}
                style={{
                    ...styles.button,
                    background: isHovered ? `linear-gradient(135deg, ${actionColor} 0%, ${actionColor}cc 100%)` : '#F8FAFC',
                    color: isHovered ? 'white' : C.navy,
                    borderColor: isHovered ? actionColor : C.border,
                    transform: isHovered ? 'translateX(5px)' : 'translateX(0)'
                }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <FontAwesomeIcon icon={icon} style={{ color: isHovered ? 'white' : actionColor }} />
                {label}
                <FontAwesomeIcon icon={faArrowRight} style={{ marginLeft: 'auto', opacity: isHovered ? 1 : 0.5 }} />
            </button>
        );
    };

    const quickActions = [
        { path: '/scolarite/salles', label: 'Gérer les salles', icon: faDoorOpen, color: '#4361ee' },
        { path: '/scolarite/enseignants', label: 'Gérer les enseignants', icon: faChalkboardTeacher, color: '#4caf50' },
        { path: '/scolarite/groupes', label: 'Gérer les groupes', icon: faUsers, color: '#ff9800' },
        { path: '/scolarite/matieres', label: 'Gérer les matières', icon: faBook, color: '#9c27b0' },
        { path: '/scolarite/emploi', label: 'Planifier les cours', icon: faCalendarAlt, color: '#f44336' },
        { path: '/scolarite/examens', label: 'Gérer les examens', icon: faGraduationCap, color: '#e91e63' },
        { path: '/scolarite/demandes', label: 'Gérer les demandes', icon: faUserPlus, color: '#00bcd4' },
        { path: '/scolarite/utilisateurs', label: 'Gérer les utilisateurs', icon: faUsersCog, color: '#8bc34a' }
    ];

    // ─── RENDU DES GRAPHIQUES ──────────────────────────────────────────────
    const renderBarChart = (data, labelKey, valueKey, color = '#4361ee') => {
        if (!data || data.length === 0) return <p style={{ color: C.textMuted }}>Aucune donnée disponible</p>;
        const maxVal = Math.max(...data.map(d => d[valueKey] || 0), 1);
        
        return (
            <div style={styles.barContainer}>
                {data.map((item, index) => (
                    <div key={index} style={styles.barItem}>
                        <span style={styles.barLabel}>{item[labelKey]}</span>
                        <div style={styles.barWrapper}>
                            <div style={styles.barFill((item[valueKey] / maxVal) * 100, color)}>
                                {item[valueKey] > 0 && item[valueKey]}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    const renderPieChart = (data, labelKey, valueKey) => {
        if (!data || data.length === 0) return <p style={{ color: C.textMuted }}>Aucune donnée disponible</p>;
        const total = data.reduce((sum, d) => sum + (d[valueKey] || 0), 0);
        if (total === 0) return <p style={{ color: C.textMuted }}>Aucune donnée</p>;

        let rotation = 0;
        const segments = data.map((item, index) => {
            const percentage = ((item[valueKey] || 0) / total) * 100;
            const seg = { ...item, percentage, rotation, color: COLORS[index % COLORS.length] };
            rotation += percentage * 3.6;
            return seg;
        });

        return (
            <div style={styles.pieContainer}>
                <div style={styles.pieWrapper}>
                    {segments.map((seg, idx) => (
                        <div key={idx} style={styles.pieSegment(seg.percentage, seg.color, seg.rotation)} />
                    ))}
                </div>
                <div style={styles.legend}>
                    {segments.map((seg, idx) => (
                        <div key={idx} style={styles.legendItem}>
                            <div style={styles.legendDot(seg.color)} />
                            {seg[labelKey]}: {seg[valueKey]}
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    // ─── ACTIVITÉ RÉCENTE ──────────────────────────────────────────────────
    const renderRecentActivity = () => {
        if (!recentActivity || recentActivity.length === 0) {
            return <p style={{ color: C.textMuted, textAlign: 'center' }}>Aucune activité récente</p>;
        }

        return (
            <div style={styles.activityList}>
                {recentActivity.map((item, index) => {
                    const isExamen = item.Type === 'Examen';
                    const isDemande = item.Type === 'Demande';
                    const color = isExamen ? '#e91e63' : isDemande ? '#00bcd4' : '#4361ee';
                    const icon = isExamen ? faGraduationCap : isDemande ? faUserPlus : faCalendarAlt;
                    const statusColor = item.Statut === 'accepté' ? '#22c55e' : 
                                      item.Statut === 'refusé' ? '#ef4444' : 
                                      item.Statut === 'en_attente' ? '#ff9800' : '#4361ee';

                    return (
                        <div key={index} style={styles.activityItem}>
                            <div style={styles.activityIcon(color)}>
                                <FontAwesomeIcon icon={icon} />
                            </div>
                            <div style={styles.activityContent}>
                                <div style={styles.activityTitle}>
                                    {isDemande ? `${item.Nom} ${item.Prenom}` : item.MatiereNom || 'Cours'}
                                </div>
                                <div style={styles.activitySubtitle}>
                                    {isDemande ? `Demande d'inscription` : 
                                     `${item.EnseignantNom} • ${item.SalleNom} • ${item.GroupeNom}`}
                                </div>
                            </div>
                            <div>
                                <span style={styles.activityBadge(statusColor)}>
                                    {item.Statut || 'Planifié'}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    // ─── RENDU PRINCIPAL ──────────────────────────────────────────────────
    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <FontAwesomeIcon icon={faSpinner} style={styles.spinner} spin />
                <p style={styles.loadingText}>Chargement du tableau de bord...</p>
                <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }

    if (error) {
        return (
            <div style={styles.errorContainer}>
                <FontAwesomeIcon icon={faExclamationTriangle} style={styles.errorIcon} />
                <h2 style={styles.errorTitle}>Erreur</h2>
                <p style={styles.errorText}>{error}</p>
                <button style={styles.retryButton} onClick={refreshData}>
                    Réessayer
                </button>
            </div>
        );
    }

    const chartData = [
        { label: 'Salles', value: stats.salles || 0, color: '#4361ee' },
        { label: 'Enseignants', value: stats.enseignants || 0, color: '#4caf50' },
        { label: 'Groupes', value: stats.groupes || 0, color: '#ff9800' },
        { label: 'Matières', value: stats.matieres || 0, color: '#9c27b0' },
        { label: 'Cours', value: stats.cours || 0, color: '#f44336' }
    ];

    return (
        <div style={styles.container}>
            <style>
                {`
                    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                    @keyframes fadeInUp { 
                        from { opacity: 0; transform: translateY(20px); } 
                        to { opacity: 1; transform: translateY(0); } 
                    }
                    .card-animation { animation: fadeInUp 0.5s ease-out; }
                    button:hover { cursor: pointer; }
                    @media print {
                        .no-print { display: none !important; }
                    }
                `}
            </style>

            {/* ─── HEADER ─── */}
            <div style={styles.header} className="card-animation">
                <div style={styles.headerContent}>
                    <div>
                        <h1 style={styles.title}>
                            <FontAwesomeIcon icon={faTachometerAlt} style={{ color: C.sky }} />
                            Tableau de bord
                        </h1>
                        <p style={styles.subtitle}>
                            Bienvenue, {username || 'Utilisateur'} · {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                    </div>
                    <div style={styles.headerActions}>
                        <button style={styles.actionBtn()} onClick={refreshData}>
                            <FontAwesomeIcon icon={faSync} /> Actualiser
                        </button>
                        <button style={styles.actionBtn()} onClick={handlePrint}>
                            <FontAwesomeIcon icon={faPrint} /> Imprimer
                        </button>
                        <button style={styles.actionBtn()} onClick={handleExport}>
                            <FontAwesomeIcon icon={faDownload} /> Exporter
                        </button>
                        <button style={styles.actionBtn('white', C.danger)} onClick={handleLogout}>
                            <FontAwesomeIcon icon={faSignOutAlt} /> Déconnexion
                        </button>
                    </div>
                </div>
            </div>

            {/* ─── TABS ─── */}
            <div style={styles.tabs} className="no-print">
                <button style={styles.tabBtn(activeTab === 'overview')} onClick={() => setActiveTab('overview')}>
                    <FontAwesomeIcon icon={faChartLine} /> Vue d'ensemble
                </button>
                <button style={styles.tabBtn(activeTab === 'charts')} onClick={() => setActiveTab('charts')}>
                    <FontAwesomeIcon icon={faChartBar} /> Graphiques
                </button>
                <button style={styles.tabBtn(activeTab === 'actions')} onClick={() => setActiveTab('actions')}>
                    <FontAwesomeIcon icon={faList} /> Actions rapides
                </button>
            </div>

            {/* ─── STATS ─── */}
            <div style={styles.statsGrid}>
                <StatCard 
                    icon={faDoorOpen} 
                    value={stats.salles} 
                    label="Salles" 
                    color="#4361ee" 
                    onClick={() => handleNavigate('/scolarite/salles')}
                />
                <StatCard 
                    icon={faChalkboardTeacher} 
                    value={stats.enseignants} 
                    label="Enseignants" 
                    color="#4caf50" 
                    onClick={() => handleNavigate('/scolarite/enseignants')}
                />
                <StatCard 
                    icon={faUsers} 
                    value={stats.groupes} 
                    label="Groupes" 
                    color="#ff9800" 
                    onClick={() => handleNavigate('/scolarite/groupes')}
                />
                <StatCard 
                    icon={faBook} 
                    value={stats.matieres} 
                    label="Matières" 
                    color="#9c27b0" 
                    onClick={() => handleNavigate('/scolarite/matieres')}
                />
                <StatCard 
                    icon={faCalendarAlt} 
                    value={stats.cours} 
                    label="Cours planifiés" 
                    color="#f44336" 
                    onClick={() => handleNavigate('/scolarite/emploi')}
                />
                <StatCard 
                    icon={faGraduationCap} 
                    value={stats.examens} 
                    label="Examens" 
                    color="#e91e63" 
                    onClick={() => handleNavigate('/scolarite/examens')}
                />
                <StatCard 
                    icon={faUserPlus} 
                    value={stats.demandesEnAttente} 
                    label="Demandes en attente" 
                    color="#00bcd4" 
                    onClick={() => handleNavigate('/scolarite/demandes')}
                    badge={{ text: `+${stats.demandesTraitees} traitées`, color: '#22c55e' }}
                />
                <StatCard 
                    icon={faUsersCog} 
                    value={stats.utilisateurs} 
                    label="Utilisateurs" 
                    color="#8bc34a" 
                    onClick={() => handleNavigate('/scolarite/utilisateurs')}
                />
            </div>

            {/* ─── VUE D'ENSEMBLE ─── */}
            {activeTab === 'overview' && (
                <div style={styles.infoGrid}>
                    <div style={styles.card} className="card-animation">
                        <h3 style={styles.cardTitle}>
                            <FontAwesomeIcon icon={faClock} /> Actions rapides
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {quickActions.slice(0, 4).map((action, index) => (
                                <ActionButton 
                                    key={index}
                                    icon={action.icon}
                                    label={action.label}
                                    color={action.color}
                                    onClick={() => handleNavigate(action.path)}
                                />
                            ))}
                        </div>
                    </div>

                    <div style={styles.card} className="card-animation">
                        <h3 style={styles.cardTitle}>
                            <FontAwesomeIcon icon={faUserGraduate} /> Activité récente
                        </h3>
                        {renderRecentActivity()}
                    </div>

                    <div style={styles.card} className="card-animation">
                        <h3 style={styles.cardTitle}>
                            <FontAwesomeIcon icon={faInfoCircle} /> À propos
                        </h3>
                        <p style={styles.text}>
                            Bienvenue dans l'interface d'administration de la scolarité.
                            Utilisez les menus pour gérer l'ensemble des ressources.
                        </p>
                        <div style={styles.infoPanel}>
                            <FontAwesomeIcon icon={faChartLine} style={{ color: 'white', fontSize: '1.1rem' }} />
                            <span style={styles.infoPanelText}>
                                EMIT - Système de gestion d'emploi du temps v2.0
                            </span>
                        </div>
                        <div style={{ ...styles.infoPanel, marginTop: '10px', background: 'rgba(13,27,75,0.05)' }}>
                            <FontAwesomeIcon icon={faBuilding} style={{ color: C.navy, fontSize: '1.1rem' }} />
                            <span style={{ ...styles.infoPanelText, color: C.navy }}>
                                École de Management et d'Innovation Technologique
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* ─── GRAPHIQUES ─── */}
            {activeTab === 'charts' && (
                <div style={styles.chartContainer}>
                    {/* Répartition des ressources */}
                    <div style={styles.chartCard} className="card-animation">
                        <h3 style={styles.chartTitle}>
                            <FontAwesomeIcon icon={faChartBar} style={{ color: C.navy }} />
                            Répartition des ressources
                        </h3>
                        {renderBarChart(chartData, 'label', 'value')}
                    </div>

                    {/* Distribution par niveau */}
                    {chartsData?.niveauDistribution && (
                        <div style={styles.chartCard} className="card-animation">
                            <h3 style={styles.chartTitle}>
                                <FontAwesomeIcon icon={faGraduationCap} style={{ color: C.navy }} />
                                Distribution par niveau
                            </h3>
                            {renderBarChart(chartsData.niveauDistribution, 'niveau', 'count', '#9c27b0')}
                        </div>
                    )}

                    {/* Distribution par filière */}
                    {chartsData?.filiereDistribution && (
                        <div style={styles.chartCard} className="card-animation">
                            <h3 style={styles.chartTitle}>
                                <FontAwesomeIcon icon={faSchool} style={{ color: C.navy }} />
                                Distribution par filière
                            </h3>
                            {renderBarChart(chartsData.filiereDistribution, 'filiere', 'count', '#ff9800')}
                        </div>
                    )}

                    {/* Distribution des demandes */}
                    {chartsData?.demandeStats && (
                        <div style={styles.chartCard} className="card-animation">
                            <h3 style={styles.chartTitle}>
                                <FontAwesomeIcon icon={faUserPlus} style={{ color: C.navy }} />
                                État des demandes
                            </h3>
                            {renderPieChart(
                                [
                                    { label: 'En attente', value: chartsData.demandeStats.enAttente || 0 },
                                    { label: 'Acceptées', value: chartsData.demandeStats.acceptees || 0 },
                                    { label: 'Refusées', value: chartsData.demandeStats.refusees || 0 }
                                ],
                                'label', 
                                'value'
                            )}
                        </div>
                    )}

                    {/* Distribution par session d'examen */}
                    {chartsData?.sessionDistribution && (
                        <div style={styles.chartCard} className="card-animation">
                            <h3 style={styles.chartTitle}>
                                <FontAwesomeIcon icon={faGraduationCap} style={{ color: C.navy }} />
                                Examens par session
                            </h3>
                            {renderPieChart(chartsData.sessionDistribution, 'session', 'count')}
                        </div>
                    )}

                    {/* Distribution par rôle utilisateur */}
                    {chartsData?.roleDistribution && (
                        <div style={styles.chartCard} className="card-animation">
                            <h3 style={styles.chartTitle}>
                                <FontAwesomeIcon icon={faUsers} style={{ color: C.navy }} />
                                Utilisateurs par rôle
                            </h3>
                            {renderPieChart(chartsData.roleDistribution, 'role', 'count')}
                        </div>
                    )}

                    {/* Évolution mensuelle des cours */}
                    {chartsData?.monthlyCours && chartsData.monthlyCours.length > 0 && (
                        <div style={styles.chartCard} className="card-animation">
                            <h3 style={styles.chartTitle}>
                                <FontAwesomeIcon icon={faLineChart} style={{ color: C.navy }} />
                                Évolution des cours (12 mois)
                            </h3>
                            {renderBarChart(chartsData.monthlyCours, 'mois', 'count', '#4361ee')}
                        </div>
                    )}
                </div>
            )}

            {/* ─── ACTIONS RAPIDES ─── */}
            {activeTab === 'actions' && (
                <div style={styles.infoGrid}>
                    {quickActions.map((action, index) => (
                        <div key={index} style={{ ...styles.card, cursor: 'pointer' }} onClick={() => handleNavigate(action.path)}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                <div style={{ 
                                    width: '44px', 
                                    height: '44px', 
                                    borderRadius: '12px', 
                                    background: getStatIconBg(action.color),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem',
                                    color: getStatIconColor(action.color)
                                }}>
                                    <FontAwesomeIcon icon={action.icon} />
                                </div>
                                <div>
                                    <div style={{ fontWeight: '700', color: C.navy, fontSize: '1rem' }}>{action.label}</div>
                                    <div style={{ fontSize: '0.8rem', color: C.textMuted }}>
                                        Cliquez pour accéder à la gestion
                                    </div>
                                </div>
                                <FontAwesomeIcon icon={faArrowRight} style={{ marginLeft: 'auto', color: C.textMuted }} />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Dashboard;