// components/Layout/Layout.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faUser, faBars, faTachometerAlt, faDoorOpen,
    faChalkboardTeacher, faUsers, faBook, faCalendarAlt,
    faSignOutAlt, faUserCog, faTimes, faUserPlus,
    faCalendarCheck, faChartLine, faFileAlt, faCog,
    faUserCircle, faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons';
import NotificationBell from '../Common/NotificationBell';
import authService from '../../services/authService';
import logo from '../../assets/images/logo-emit.png';
import toast from 'react-hot-toast';

// ============================================
// Palette EMIT officielle (logo)
// ============================================
const C = {
    navy: '#0D1B4B',
    navyDark: '#081236',
    navyLight: '#1A3060',
    sky: '#89C4E1',
    skyDark: '#5aaacf',
    skyLight: '#b8dff0',
    white: '#FFFFFF',
    bgPage: '#F0F6FC',
    textMuted: '#7A9BBD',
    borderLight: 'rgba(137,196,225,0.15)',
    danger: '#ef4444',
    success: '#22c55e',
    facebookBlue: '#1877f2',
    facebookBg: '#f0f2f5',
    facebookGray: '#65676b',
    facebookBorder: '#ced0d4'
};

const Layout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [isMobile, setIsMobile] = useState(false);
    const [activeItem, setActiveItem] = useState('');
    const [pageTitle, setPageTitle] = useState('Tableau de bord');
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const [userInitial, setUserInitial] = useState('');
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const role = authService.getRole();
    const username = authService.getUsername();

    // ─── Récupérer la première lettre du nom ──────────────────────────────
    const getUserInitial = () => {
        const user = authService.getUser();

        if (user) {
            let fullName = '';
            if (user.prenom && user.nom) {
                fullName = `${user.prenom} ${user.nom}`;
            } else if (user.nom) {
                fullName = user.nom;
            } else if (user.prenom) {
                fullName = user.prenom;
            } else if (user.username) {
                fullName = user.username;
            }

            if (fullName && fullName.trim().length > 0) {
                return fullName.trim().charAt(0).toUpperCase();
            }

            if (user.email) {
                return user.email.charAt(0).toUpperCase();
            }
        }

        return 'U';
    };

    // ─── Vérification unique de session au chargement ─────────────────────
    useEffect(() => {
        const checkAuth = () => {
            const isAuth = authService.isAuthenticated();
            if (!isAuth) {
                authService.clearSession();
                navigate('/login', { replace: true });
                return;
            }
            if (location.pathname.startsWith('/scolarite') && role !== 'scolarite') {
                toast.error('Accès non autorisé');
                navigate('/login', { replace: true });
                return;
            }
            if (location.pathname.startsWith('/enseignant') && role !== 'enseignant') {
                toast.error('Accès non autorisé');
                navigate('/login', { replace: true });
                return;
            }
        };
        checkAuth();
        setUserInitial(getUserInitial());
        setIsCheckingAuth(false);
    }, [navigate, location.pathname, role]);

    // ─── Mettre à jour l'initiale quand l'utilisateur change ──────────────
    useEffect(() => {
        setUserInitial(getUserInitial());
    }, [username]);

    // ─── Rafraîchir la session périodiquement ─────────────────────────────
    useEffect(() => {
        if (!authService.isAuthenticated()) return;
        const refreshInterval = setInterval(() => {
            if (authService.isAuthenticated()) authService.refreshSession();
        }, 30 * 60 * 1000);
        const handleUserActivity = () => {
            if (authService.isAuthenticated()) authService.refreshSession();
        };
        window.addEventListener('click', handleUserActivity);
        window.addEventListener('keypress', handleUserActivity);
        window.addEventListener('scroll', handleUserActivity);
        return () => {
            clearInterval(refreshInterval);
            window.removeEventListener('click', handleUserActivity);
            window.removeEventListener('keypress', handleUserActivity);
            window.removeEventListener('scroll', handleUserActivity);
        };
    }, []);

    // ─── Vérifier la session périodiquement ──────────────────────────────
    useEffect(() => {
        if (!authService.isAuthenticated()) return;
        const checkSession = setInterval(() => {
            if (authService.isAuthenticated() && authService.isSessionExpired()) {
                authService.clearSession();
                toast.error('Session expirée, veuillez vous reconnecter');
                navigate('/login', { replace: true });
            }
        }, 60000);
        return () => clearInterval(checkSession);
    }, [navigate]);

    // ─── Responsive ─────────────────────────────────────────────────────────
    useEffect(() => {
        const handleResize = () => {
            const mobile = window.innerWidth <= 768;
            setIsMobile(mobile);
            setSidebarOpen(!mobile);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // ─── Navigation ────────────────────────────────────────────────────────
    useEffect(() => {
        setActiveItem(location.pathname);
        setPageTitle(getPageTitle(location.pathname));
    }, [location]);

    const getPageTitle = (path) => {
        const titles = {
            '/scolarite': 'Tableau de bord Scolarité',
            '/scolarite/salles': 'Gestion des Salles',
            '/scolarite/enseignants': 'Gestion des Enseignants',
            '/scolarite/groupes': 'Gestion des Groupes',
            '/scolarite/matieres': 'Gestion des Matières',
            '/scolarite/examens': 'Gestion des Examens',
            '/scolarite/emploi': 'Planification des Cours',
            '/scolarite/utilisateurs': 'Gestion des Utilisateurs',
            '/scolarite/demandes': 'Gestion des Demandes',
            '/enseignant': 'Dashboard Enseignant',
            '/enseignant/disponibilites': 'Gestion des Disponibilités',
            '/etudiant/emploi': 'Mon Emploi du Temps',
            '/etudiant/examens': 'Mes Examens',
            '/profil': 'Mon Profil'
        };
        return titles[path] || 'Tableau de bord';
    };

    // ─── Déconnexion avec confirmation (Style Facebook) ─────────────────────
    const handleLogoutClick = () => {
        setShowLogoutModal(true);
        if (isMobile) setSidebarOpen(false);
    };

    const confirmLogout = () => {
        setShowLogoutModal(false);
        authService.logout();
        toast.success('Déconnexion réussie');
        navigate('/login', { replace: true });
    };

    const cancelLogout = () => {
        setShowLogoutModal(false);
    };

    const handleNavigate = (path) => {
        navigate(path);
        if (isMobile) setSidebarOpen(false);
    };

    const goToProfil = () => {
        navigate('/profil');
        if (isMobile) setSidebarOpen(false);
    };

    // ============================================
    // MENU STRUCTURE - UNIFIÉE
    // ============================================
    const menuItems = role === 'scolarite' ? [
        { 
            category: "ADMINISTRATION", 
            items: [
                { path: '/scolarite', label: 'Tableau de bord', icon: faTachometerAlt }
            ]
        },
        { 
            category: "GESTION DES COURS", 
            items: [
                { path: '/scolarite/emploi', label: 'Emploi du temps', icon: faCalendarAlt },
                { path: '/scolarite/examens', label: 'Examens', icon: faCalendarCheck },
                { path: '/scolarite/matieres', label: 'Matières', icon: faBook }
            ]
        },
        { 
            category: "GESTION DES RESSOURCES", 
            items: [
                { path: '/scolarite/salles', label: 'Salles', icon: faDoorOpen },
                { path: '/scolarite/enseignants', label: 'Enseignants', icon: faChalkboardTeacher },
                { path: '/scolarite/groupes', label: 'Groupes', icon: faUsers }
            ]
        },
        { 
            category: "ADMINISTRATION", 
            items: [
                { path: '/scolarite/utilisateurs', label: 'Utilisateurs', icon: faUserCog },
                { path: '/scolarite/demandes', label: 'Demandes', icon: faUserPlus }
            ]
        },
        
    ] : role === 'enseignant' ? [
        { 
            category: "ADMINISTRATION", 
            items: [
                { path: '/enseignant', label: 'Tableau de bord', icon: faTachometerAlt }
            ]
        },
        { 
            category: "GESTION", 
            items: [
                { path: '/enseignant/emploi', label: 'Mon emploi du temps', icon: faCalendarAlt },
                { path: '/enseignant/disponibilites', label: 'Disponibilités', icon: faCalendarCheck }
            ]
        },
       
    ] : [ // Étudiant
        { 
            category: "MON ESPACE", 
            items: [
                { path: '/etudiant/emploi', label: 'Mon emploi du temps', icon: faCalendarAlt },
                { path: '/etudiant/examens', label: 'Mes examens', icon: faCalendarCheck }
            ]
        },
        { 
            category: "MON COMPTE", 
            items: [
                { path: '/profil', label: 'Mon Profil', icon: faUserCircle }
            ]
        }
    ];

    // ---- Styles ----
    const SIDEBAR_W = sidebarOpen ? '260px' : '70px';

    const styles = {
        layout: {
            display: 'flex',
            minHeight: '100vh',
            background: '#F0F6FC',
            position: 'relative',
        },
        overlay: {
            display: isMobile && sidebarOpen ? 'block' : 'none',
            position: 'fixed',
            inset: 0,
            background: 'rgba(13,27,75,0.45)',
            zIndex: 999,
            backdropFilter: 'blur(2px)',
        },
        sidebar: {
            width: isMobile ? '260px' : SIDEBAR_W,
            background: 'linear-gradient(180deg, #0D1B4B 0%, #1A3060 100%)',
            color: C.white,
            transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
            display: 'flex',
            flexDirection: 'column',
            position: isMobile ? 'fixed' : 'fixed',
            left: isMobile ? (sidebarOpen ? 0 : '-260px') : 0,
            top: 0,
            bottom: 0,
            zIndex: 1000,
            overflowX: 'hidden',
            boxShadow: '4px 0 24px rgba(13,27,75,0.25)',
        },
        sidebarHeader: {
            padding: '24px 16px 20px',
            textAlign: 'center',
            borderBottom: `1px solid ${C.borderLight}`,
            marginBottom: '8px',
            position: 'relative',
        },
        closeBtnMobile: {
            display: isMobile ? 'flex' : 'none',
            position: 'absolute',
            top: '14px',
            right: '14px',
            background: 'rgba(137,196,225,0.15)',
            border: 'none',
            color: C.sky,
            borderRadius: '8px',
            width: '30px',
            height: '30px',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '0.85rem',
        },
        logoImage: {
            width: sidebarOpen || isMobile ? '68px' : '42px',
            height: sidebarOpen || isMobile ? '68px' : '42px',
            borderRadius: '50%',
            objectFit: 'cover',
            border: `3px solid ${C.sky}`,
            transition: 'all 0.3s ease',
            boxShadow: '0 0 16px rgba(137,196,225,0.35)',
        },
        logoText: {
            display: sidebarOpen || isMobile ? 'block' : 'none',
            fontSize: '1.25rem',
            fontWeight: '800',
            color: C.sky,
            marginTop: '10px',
            letterSpacing: '2px',
        },
        logoSubtitle: {
            display: sidebarOpen || isMobile ? 'block' : 'none',
            fontSize: '0.65rem',
            color: C.textMuted,
            marginTop: '4px',
            letterSpacing: '0.5px',
        },
        sidebarMenu: {
            flex: 1,
            overflowY: 'auto',
            padding: '8px 10px',
        },
        menuCategory: {
            display: sidebarOpen || isMobile ? 'block' : 'none',
            fontSize: '0.62rem',
            color: C.textMuted,
            padding: '12px 12px 4px',
            textTransform: 'uppercase',
            letterSpacing: '1.2px',
            fontWeight: '600',
        },
        menuItem: (isActive) => ({
            display: 'flex',
            alignItems: 'center',
            gap: sidebarOpen || isMobile ? '12px' : '0',
            padding: sidebarOpen || isMobile ? '11px 14px' : '11px',
            borderRadius: '10px',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            marginBottom: '3px',
            justifyContent: sidebarOpen || isMobile ? 'flex-start' : 'center',
            background: isActive
                ? 'linear-gradient(135deg, rgba(137,196,225,0.22), rgba(137,196,225,0.10))'
                : 'transparent',
            color: isActive ? C.sky : 'rgba(255,255,255,0.75)',
            borderLeft: isActive ? `3px solid ${C.sky}` : '3px solid transparent',
            fontWeight: isActive ? '600' : '400',
        }),
        menuIcon: {
            fontSize: '1rem',
            minWidth: sidebarOpen || isMobile ? 'auto' : '30px',
            display: 'flex',
            justifyContent: 'center',
        },
        menuLabel: {
            display: sidebarOpen || isMobile ? 'block' : 'none',
            fontSize: '0.84rem',
        },
        menuDivider: {
            height: '1px',
            background: C.borderLight,
            margin: '12px 0',
        },
        logoutItem: {
            display: 'flex',
            alignItems: 'center',
            gap: sidebarOpen || isMobile ? '12px' : '0',
            padding: sidebarOpen || isMobile ? '11px 14px' : '11px',
            borderRadius: '10px',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            marginBottom: '3px',
            justifyContent: sidebarOpen || isMobile ? 'flex-start' : 'center',
            color: '#f87171',
            borderLeft: '3px solid transparent',
        },
        mainContent: {
            flex: 1,
            marginLeft: isMobile ? 0 : SIDEBAR_W,
            transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
        },
        topBar: {
            background: C.white,
            padding: '14px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 12px rgba(13,27,75,0.06)',
            position: 'sticky',
            top: 0,
            zIndex: 998,
            borderBottom: `1px solid ${C.borderLight}`,
        },
        topBarLeft: {
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
        },
        menuToggle: {
            background: 'rgba(13,27,75,0.06)',
            border: 'none',
            fontSize: '1.1rem',
            cursor: 'pointer',
            color: C.navy,
            display: 'flex',
            alignItems: 'center',
            padding: '8px 10px',
            borderRadius: '8px',
            transition: 'all 0.2s ease',
        },
        pageTitleH1: {
            fontSize: '1.15rem',
            color: C.navy,
            margin: 0,
            fontWeight: '700',
        },
        pageTitleP: {
            fontSize: '0.76rem',
            color: '#7A9BBD',
            margin: '2px 0 0',
            fontWeight: '400',
        },
        userInfo: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
        },
        notificationWrapper: {
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '38px',
            height: '38px',
            background: 'rgba(13,27,75,0.06)',
            borderRadius: '50%',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
        },
        userAvatar: {
            width: '38px',
            height: '38px',
            background: 'linear-gradient(135deg, #0D1B4B, #89C4E1)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: C.white,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 2px 8px rgba(13,27,75,0.2)',
            fontSize: '1rem',
            fontWeight: '700',
            border: `2px solid ${C.sky}`,
            userSelect: 'none',
            textTransform: 'uppercase',
        },
        usernameLabel: {
            display: isMobile ? 'none' : 'flex',
            flexDirection: 'column',
        },
        usernameName: {
            fontSize: '0.8rem',
            fontWeight: '600',
            color: C.navy,
        },
        usernameRole: {
            fontSize: '0.68rem',
            color: '#7A9BBD',
            textTransform: 'capitalize',
        },
        pageContent: {
            padding: isMobile ? '14px' : '24px',
            flex: 1,
        },
        // ─── Modal de confirmation de déconnexion (Style Facebook) ──────────
        modalOverlay: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '16px',
            backdropFilter: 'blur(2px)',
        },
        modalContent: {
            background: '#ffffff',
            borderRadius: '12px',
            width: '440px',
            maxWidth: '100%',
            boxShadow: '0 12px 28px rgba(0, 0, 0, 0.25)',
            padding: '0',
            textAlign: 'center',
            animation: 'modalFadeIn 0.2s ease-out',
        },
        modalHeader: {
            padding: '20px 24px 12px',
            borderBottom: '1px solid #e4e6eb',
        },
        modalTitle: {
            color: '#050505',
            fontSize: '1.25rem',
            fontWeight: '700',
            margin: 0,
            padding: 0,
        },
        modalBody: {
            padding: '20px 24px 30px',
        },
        modalIconContainer: {
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: '#f0f2f5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 14px',
        },
        modalIcon: {
            color: '#1877f2',
            fontSize: '1.8rem',
        },
        modalText: {
            color: '#65676b',
            fontSize: '0.95rem',
            margin: '0 0 4px 0',
            lineHeight: 1.5,
            fontWeight: '400',
        },
        modalTextBold: {
            color: '#050505',
            fontSize: '0.95rem',
            margin: 0,
            fontWeight: '600',
        },
        modalActions: {
            display: 'flex',
            gap: '8px',
            padding: '0 24px 20px',
            justifyContent: 'center',
        },
        modalBtnCancel: {
            flex: 1,
            padding: '10px 16px',
            background: '#e4e6eb',
            color: '#050505',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.95rem',
            transition: 'all 0.15s ease',
            fontFamily: 'inherit',
        },
        modalBtnConfirm: {
            flex: 1,
            padding: '10px 16px',
            background: '#1877f2',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.95rem',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.15s ease',
            fontFamily: 'inherit',
        }
    };

    if (isCheckingAuth) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#F0F6FC' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="emit-spinner"></div>
                    <p style={{ marginTop: '16px', color: C.navy, fontWeight: '600' }}>Chargement...</p>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.layout}>
            {/* Overlay mobile */}
            <div style={styles.overlay} onClick={() => setSidebarOpen(false)} />

            {/* Sidebar */}
            <div style={styles.sidebar}>
                <div style={styles.sidebarHeader}>
                    <button style={styles.closeBtnMobile} onClick={() => setSidebarOpen(false)}>
                        <FontAwesomeIcon icon={faTimes} />
                    </button>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <img
                            src={logo}
                            alt="EMIT Logo"
                            style={styles.logoImage}
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://via.placeholder.com/70?text=EMIT';
                            }}
                        />
                        <div style={styles.logoText}>EMIT</div>
                        <p style={styles.logoSubtitle}>Gestion Emploi du Temps</p>
                    </div>
                </div>

                <div style={styles.sidebarMenu}>
                    {menuItems.map((section, idx) => (
                        <div key={idx}>
                            <p style={styles.menuCategory}>{section.category}</p>
                            {section.items.map((item, itemIdx) => {
                                const isActive = activeItem === item.path;
                                return (
                                    <div
                                        key={itemIdx}
                                        style={styles.menuItem(isActive)}
                                        onClick={() => handleNavigate(item.path)}
                                        onMouseEnter={(e) => {
                                            if (!isActive) {
                                                e.currentTarget.style.background = 'rgba(137,196,225,0.10)';
                                                e.currentTarget.style.color = C.white;
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (!isActive) {
                                                e.currentTarget.style.background = 'transparent';
                                                e.currentTarget.style.color = 'rgba(255,255,255,0.75)';
                                            }
                                        }}
                                    >
                                        <span style={styles.menuIcon}><FontAwesomeIcon icon={item.icon} /></span>
                                        <span style={styles.menuLabel}>{item.label}</span>
                                    </div>
                                );
                            })}
                        </div>
                    ))}

                    <div style={styles.menuDivider}></div>
                    <p style={styles.menuCategory}>Session</p>
                    <div
                        style={styles.logoutItem}
                        onClick={handleLogoutClick}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(239,68,68,0.12)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                        }}
                    >
                        <span style={styles.menuIcon}><FontAwesomeIcon icon={faSignOutAlt} /></span>
                        <span style={styles.menuLabel}>Déconnexion</span>
                    </div>
                </div>
            </div>

            {/* Contenu principal */}
            <div style={styles.mainContent}>
                {/* Top Bar */}
                <div style={styles.topBar}>
                    <div style={styles.topBarLeft}>
                        <button
                            style={styles.menuToggle}
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(13,27,75,0.12)';
                                e.currentTarget.style.color = C.sky;
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(13,27,75,0.06)';
                                e.currentTarget.style.color = C.navy;
                            }}
                        >
                            <FontAwesomeIcon icon={faBars} />
                        </button>
                        <div>
                            <h1 style={styles.pageTitleH1}>{pageTitle}</h1>
                            <p style={styles.pageTitleP}>Bienvenue, {username || 'Invité'}</p>
                        </div>
                    </div>
                    <div style={styles.userInfo}>
                        {role === 'scolarite' && (
                            <div style={styles.notificationWrapper}>
                                <NotificationBell />
                            </div>
                        )}
                        <div 
                            style={styles.userAvatar}
                            onClick={goToProfil}
                            title="Voir mon profil"
                        >
                            {userInitial || 'U'}
                        </div>
                    </div>
                </div>

                {/* Page content */}
                <div style={styles.pageContent}>
                    {children}
                </div>
            </div>

            {/* ─── Modal de confirmation de déconnexion (Style Facebook) ─── */}
            {showLogoutModal && (
                <div style={styles.modalOverlay} onClick={cancelLogout}>
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>Déconnexion ?</h3>
                        </div>
                        <div style={styles.modalBody}>
                        
                            <p style={styles.modalText}>Souhaitez-vous vraiment vous</p>
                            <p style={styles.modalTextBold}>déconnecter ?</p>
                        </div>
                        <div style={styles.modalActions}>
                            <button
                                style={styles.modalBtnCancel}
                                onClick={cancelLogout}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#d8dadf';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = '#e4e6eb';
                                }}
                            >
                                Non
                            </button>
                            <button
                                style={styles.modalBtnConfirm}
                                onClick={confirmLogout}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#166fe5';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = '#1877f2';
                                }}
                            >
                                <FontAwesomeIcon icon={faSignOutAlt} /> Oui
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Layout;