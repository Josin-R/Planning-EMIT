// components/Common/NotificationBell.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell, faInfoCircle, faExclamationTriangle, faCheckCircle, faSpinner, faTimes } from '@fortawesome/free-solid-svg-icons';
import api from '../../services/api';
import authService from '../../services/authService';
import toast from 'react-hot-toast';

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [role, setRole] = useState(null);
    const [error, setError] = useState(null);
    const [isMounted, setIsMounted] = useState(true);
    const dropdownRef = useRef(null);
    const buttonRef = useRef(null);

    // ─── Récupérer le rôle ──────────────────────────────────────────────
    useEffect(() => {
        const userRole = authService.getRole();
        setRole(userRole);
        console.log('🔔 NotificationBell - Role:', userRole);
        setIsMounted(true);

        return () => {
            setIsMounted(false);
        };
    }, []);

    // ─── Charger les notifications ──────────────────────────────────────
    const loadNotifications = useCallback(async () => {
        // UNIQUEMENT pour la scolarité
        if (role !== 'scolarite') {
            console.log('🔔 NotificationBell - Non scolarité, pas de notifications');
            return;
        }
        
        setLoading(true);
        setError(null);
        try {
            const response = await api.get('/Notifications/scolarite');
            console.log('📋 Réponse notifications:', response.data);
            
            if (isMounted) {
                if (response.data && response.data.success) {
                    setNotifications(response.data.data || []);
                    setUnreadCount(response.data.unreadCount || 0);
                } else {
                    setNotifications([]);
                    setUnreadCount(0);
                    setError(response.data?.message || 'Erreur chargement');
                }
            }
        } catch (error) {
            console.error('❌ Erreur chargement notifications:', error);
            if (isMounted) {
                setNotifications([]);
                setUnreadCount(0);
                // Ne pas afficher de toast pour éviter le spam
                setError('Impossible de charger les notifications');
            }
        } finally {
            if (isMounted) {
                setLoading(false);
            }
        }
    }, [role, isMounted]);

    // ─── Charger le nombre de notifications non lues ────────────────────
    const loadUnreadCount = useCallback(async () => {
        if (role !== 'scolarite') return;
        
        try {
            const response = await api.get('/Notifications/scolarite/unread-count');
            if (isMounted && response.data && response.data.success) {
                setUnreadCount(response.data.unreadCount || 0);
            }
        } catch (error) {
            console.warn('⚠️ Erreur comptage notifications:', error.message);
            // Ne pas afficher d'erreur
        }
    }, [role, isMounted]);

    // ─── Effets ──────────────────────────────────────────────────────────
    useEffect(() => {
        if (role === 'scolarite') {
            loadNotifications();
            // Rafraîchir le compte toutes les 30 secondes
            const interval = setInterval(loadUnreadCount, 30000);
            return () => {
                clearInterval(interval);
            };
        }
    }, [role, loadNotifications, loadUnreadCount]);

    // ─── Fermer le dropdown en cliquant à l'extérieur ──────────────────
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && 
                !dropdownRef.current.contains(event.target) &&
                buttonRef.current && 
                !buttonRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // ─── Marquer une notification comme lue ─────────────────────────────
    const markAsRead = async (id) => {
        try {
            const response = await api.put(`/Notifications/${id}/read`);
            if (response.data && response.data.success) {
                setNotifications(prev => 
                    prev.map(n => n.id === id ? { ...n, estLue: true } : n)
                );
                setUnreadCount(prev => Math.max(0, prev - 1));
                toast.success('Notification marquée comme lue');
            }
        } catch (error) {
            console.error('❌ Erreur marquage notification:', error);
            toast.error('Erreur lors du marquage');
        }
    };

    // ─── Tout marquer comme lu ──────────────────────────────────────────
    const markAllAsRead = async () => {
        try {
            const response = await api.put('/Notifications/mark-all-read');
            if (response.data && response.data.success) {
                setNotifications(prev => prev.map(n => ({ ...n, estLue: true })));
                setUnreadCount(0);
                toast.success('Toutes les notifications ont été marquées comme lues');
            }
        } catch (error) {
            console.error('❌ Erreur marquage toutes notifications:', error);
            toast.error('Erreur lors du marquage');
        }
    };

    // ─── Récupérer l'icône selon le type ──────────────────────────────
    const getIconByType = (type) => {
        switch (type) {
            case 'warning':
                return <FontAwesomeIcon icon={faExclamationTriangle} style={{ color: '#f56565' }} />;
            case 'success':
                return <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#48bb78' }} />;
            case 'danger':
                return <FontAwesomeIcon icon={faExclamationTriangle} style={{ color: '#ed8936' }} />;
            default:
                return <FontAwesomeIcon icon={faInfoCircle} style={{ color: '#c9a03d' }} />;
        }
    };

    // ─── Formater la date ──────────────────────────────────────────────
    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            const now = new Date();
            const diff = now - date;
            const minutes = Math.floor(diff / 60000);
            const hours = Math.floor(diff / 3600000);
            const days = Math.floor(diff / 86400000);

            if (minutes < 1) return "À l'instant";
            if (minutes < 60) return `Il y a ${minutes} min`;
            if (hours < 24) return `Il y a ${hours} h`;
            if (days === 1) return "Hier";
            if (days < 7) return `Il y a ${days} jours`;
            return date.toLocaleDateString('fr-FR');
        } catch {
            return dateStr;
        }
    };

    // ─── Styles ──────────────────────────────────────────────────────────
    const styles = {
        container: { 
            position: 'relative', 
            display: 'inline-block' 
        },
        bellButton: { 
            background: 'none', 
            border: 'none', 
            cursor: 'pointer', 
            position: 'relative', 
            padding: '8px', 
            borderRadius: '50%', 
            transition: 'all 0.3s',
            color: '#1a3a5c',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            fontSize: '1.2rem'
        },
        badge: { 
            position: 'absolute', 
            top: '-4px', 
            right: '-4px', 
            background: '#ef4444', 
            color: 'white', 
            borderRadius: '50%', 
            padding: '2px 6px', 
            fontSize: '0.65rem', 
            fontWeight: 'bold', 
            minWidth: '18px',
            height: '18px',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 6px rgba(239,68,68,0.3)'
        },
        dropdown: { 
            position: 'absolute', 
            top: 'calc(100% + 8px)', 
            right: 0, 
            width: '380px', 
            maxWidth: '90vw',
            maxHeight: '450px', 
            overflowY: 'auto', 
            background: 'white', 
            borderRadius: '12px', 
            boxShadow: '0 8px 30px rgba(0,0,0,0.15)', 
            zIndex: 1000, 
            border: '1px solid #e2e8f0',
            overflowX: 'hidden'
        },
        dropdownHeader: {
            padding: '14px 18px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#f7fafc',
            borderRadius: '12px 12px 0 0',
            position: 'sticky',
            top: 0,
            zIndex: 1,
            flexWrap: 'wrap',
            gap: '8px'
        },
        dropdownTitle: {
            fontWeight: '600',
            color: '#0a2540',
            margin: 0,
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        },
        markAllBtn: {
            background: 'none',
            border: 'none',
            color: '#c9a03d',
            fontSize: '0.7rem',
            cursor: 'pointer',
            padding: '4px 12px',
            borderRadius: '4px',
            transition: 'all 0.3s',
            fontWeight: '500'
        },
        notificationItem: { 
            padding: '12px 16px', 
            borderBottom: '1px solid #e2e8f0', 
            cursor: 'pointer', 
            transition: 'background 0.3s',
            position: 'relative'
        },
        notificationUnread: { 
            background: '#fef5e7',
            borderLeft: '3px solid #c9a03d'
        },
        notificationHeader: {
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '4px'
        },
        notificationTitle: { 
            fontWeight: '600', 
            fontSize: '0.85rem', 
            color: '#0a2540',
            flex: 1
        },
        notificationMessage: { 
            fontSize: '0.78rem', 
            color: '#4a5568', 
            marginBottom: '4px',
            lineHeight: '1.4',
            paddingLeft: '26px'
        },
        notificationDate: { 
            fontSize: '0.65rem', 
            color: '#a0aec0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingLeft: '26px'
        },
        emptyMessage: { 
            padding: '40px 20px', 
            textAlign: 'center', 
            color: '#a0aec0', 
            fontSize: '0.85rem' 
        },
        markReadBtn: {
            background: 'none',
            border: 'none',
            color: '#c9a03d',
            fontSize: '0.6rem',
            cursor: 'pointer',
            padding: '2px 10px',
            borderRadius: '12px',
            transition: 'all 0.3s'
        },
        loadingContainer: {
            padding: '30px 20px',
            textAlign: 'center',
            color: '#a0aec0'
        },
        errorContainer: {
            padding: '20px',
            textAlign: 'center',
            color: '#ef4444',
            fontSize: '0.8rem'
        },
        scrollable: {
            maxHeight: '380px',
            overflowY: 'auto'
        }
    };

    // ─── NE PAS AFFICHER LA CLOCHE POUR LES ENSEIGNANTS ──────────────
    if (role !== 'scolarite') {
        return null;
    }

    return (
        <div style={styles.container}>
            <button 
                ref={buttonRef}
                style={styles.bellButton}
                onClick={() => setShowDropdown(!showDropdown)}
                onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(0,0,0,0.05)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'none';
                }}
                title="Notifications"
            >
                <FontAwesomeIcon icon={faBell} />
                {unreadCount > 0 && (
                    <span style={styles.badge}>
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {showDropdown && (
                <div style={styles.dropdown} ref={dropdownRef}>
                    <div style={styles.dropdownHeader}>
                        <h4 style={styles.dropdownTitle}>
                            <FontAwesomeIcon icon={faBell} style={{ color: '#c9a03d' }} />
                            Notifications
                            {unreadCount > 0 && (
                                <span style={{
                                    fontSize: '0.6rem',
                                    background: '#ef4444',
                                    color: 'white',
                                    padding: '1px 8px',
                                    borderRadius: '10px',
                                    marginLeft: '6px'
                                }}>
                                    {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                                </span>
                            )}
                        </h4>
                        {unreadCount > 0 && (
                            <button 
                                style={styles.markAllBtn}
                                onClick={markAllAsRead}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = 'rgba(201,160,61,0.1)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'none';
                                }}
                            >
                                Tout marquer comme lu
                            </button>
                        )}
                    </div>
                    
                    <div style={styles.scrollable}>
                        {loading ? (
                            <div style={styles.loadingContainer}>
                                <FontAwesomeIcon icon={faSpinner} spin style={{ marginRight: '8px' }} />
                                Chargement...
                            </div>
                        ) : error ? (
                            <div style={styles.errorContainer}>
                                <FontAwesomeIcon icon={faExclamationTriangle} style={{ marginRight: '8px' }} />
                                {error}
                            </div>
                        ) : notifications.length === 0 ? (
                            <div style={styles.emptyMessage}>
                                <FontAwesomeIcon icon={faBell} style={{ 
                                    fontSize: '2rem', 
                                    opacity: 0.3, 
                                    marginBottom: '12px',
                                    display: 'block',
                                    marginLeft: 'auto',
                                    marginRight: 'auto'
                                }} />
                                <p>Aucune notification</p>
                                <p style={{ fontSize: '0.7rem', marginTop: '4px' }}>
                                    Les notifications apparaîtront ici
                                </p>
                            </div>
                        ) : (
                            notifications.map(notif => {
                                const isUnread = !notif.estLue;
                                return (
                                    <div 
                                        key={notif.id}
                                        style={{
                                            ...styles.notificationItem,
                                            ...(isUnread ? styles.notificationUnread : {})
                                        }}
                                        onClick={() => isUnread && markAsRead(notif.id)}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = '#f7fafc';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = isUnread ? '#fef5e7' : 'white';
                                        }}
                                    >
                                        <div style={styles.notificationHeader}>
                                            {getIconByType(notif.type)}
                                            <span style={styles.notificationTitle}>
                                                {notif.titre || 'Nouvelle notification'}
                                            </span>
                                            {isUnread && (
                                                <span style={{
                                                    fontSize: '0.5rem',
                                                    background: '#c9a03d',
                                                    color: 'white',
                                                    padding: '1px 8px',
                                                    borderRadius: '10px',
                                                    textTransform: 'uppercase',
                                                    fontWeight: '600'
                                                }}>
                                                    Nouveau
                                                </span>
                                            )}
                                        </div>
                                        <div style={styles.notificationMessage}>
                                            {notif.message || 'Aucun message'}
                                        </div>
                                        <div style={styles.notificationDate}>
                                            <span>{formatDate(notif.dateCreation)}</span>
                                            {isUnread && (
                                                <button 
                                                    style={styles.markReadBtn}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        markAsRead(notif.id);
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.background = 'rgba(201,160,61,0.1)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.background = 'none';
                                                    }}
                                                >
                                                    Marquer comme lue
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;