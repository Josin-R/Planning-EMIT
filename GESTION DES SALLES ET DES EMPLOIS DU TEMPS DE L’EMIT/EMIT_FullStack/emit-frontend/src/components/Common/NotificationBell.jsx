// components/Common/NotificationBell.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell, faInfoCircle, faExclamationTriangle, faCheckCircle, faSpinner } from '@fortawesome/free-solid-svg-icons';
import api from '../../services/api';
import authService from '../../services/authService';
import toast from 'react-hot-toast';

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [role, setRole] = useState(null);

    useEffect(() => {
        const userRole = authService.getRole();
        setRole(userRole);
        console.log('NotificationBell - Role:', userRole);
    }, []);

    const loadNotifications = useCallback(async () => {
        // UNIQUEMENT pour la scolarité
        if (role !== 'scolarite') {
            console.log('NotificationBell - Non scolarité, pas de notifications');
            return;
        }
        
        setLoading(true);
        try {
            const response = await api.get('/Notifications/scolarite');
            console.log('Réponse notifications:', response.data);
            
            if (response.data && response.data.success) {
                setNotifications(response.data.data || []);
                setUnreadCount(response.data.unreadCount || 0);
            } else {
                setNotifications([]);
                setUnreadCount(0);
            }
        } catch (error) {
            console.error('Erreur chargement notifications:', error);
            setNotifications([]);
            setUnreadCount(0);
        } finally {
            setLoading(false);
        }
    }, [role]);

    const loadUnreadCount = useCallback(async () => {
        if (role !== 'scolarite') return;
        
        try {
            const response = await api.get('/Notifications/scolarite/unread-count');
            if (response.data && response.data.success) {
                setUnreadCount(response.data.unreadCount || 0);
            }
        } catch (error) {
            console.error('Erreur comptage notifications:', error);
        }
    }, [role]);

    useEffect(() => {
        if (role === 'scolarite') {
            loadNotifications();
            const interval = setInterval(loadUnreadCount, 30000);
            return () => clearInterval(interval);
        }
    }, [role, loadNotifications, loadUnreadCount]);

    const markAsRead = async (id) => {
        try {
            const response = await api.put(`/Notifications/${id}/read`);
            if (response.data && response.data.success) {
                setNotifications(notifications.map(n => 
                    n.id === id ? { ...n, estLue: true } : n
                ));
                setUnreadCount(prev => Math.max(0, prev - 1));
                toast.success('Notification marquée comme lue');
            }
        } catch (error) {
            console.error('Erreur marquage notification:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            const response = await api.put('/Notifications/mark-all-read');
            if (response.data && response.data.success) {
                setNotifications(notifications.map(n => ({ ...n, estLue: true })));
                setUnreadCount(0);
                toast.success('Toutes les notifications ont été marquées comme lues');
            }
        } catch (error) {
            console.error('Erreur marquage toutes notifications:', error);
        }
    };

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
            height: '40px'
        },
        badge: { 
            position: 'absolute', 
            top: '-5px', 
            right: '-5px', 
            background: '#f56565', 
            color: 'white', 
            borderRadius: '50%', 
            padding: '2px 6px', 
            fontSize: '0.7rem', 
            fontWeight: 'bold', 
            minWidth: '18px',
            textAlign: 'center'
        },
        dropdown: { 
            position: 'absolute', 
            top: '100%', 
            right: 0, 
            width: '380px', 
            maxHeight: '450px', 
            overflowY: 'auto', 
            background: 'white', 
            borderRadius: '12px', 
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)', 
            zIndex: 1000, 
            marginTop: '8px',
            border: '1px solid #e2e8f0'
        },
        dropdownHeader: {
            padding: '12px 16px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#f7fafc',
            borderRadius: '12px 12px 0 0',
            position: 'sticky',
            top: 0,
            zIndex: 1
        },
        dropdownTitle: {
            fontWeight: '600',
            color: '#0a2540',
            margin: 0,
            fontSize: '1rem'
        },
        markAllBtn: {
            background: 'none',
            border: 'none',
            color: '#c9a03d',
            fontSize: '0.7rem',
            cursor: 'pointer',
            padding: '4px 8px',
            borderRadius: '4px',
            transition: 'all 0.3s'
        },
        notificationItem: { 
            padding: '12px 16px', 
            borderBottom: '1px solid #e2e8f0', 
            cursor: 'pointer', 
            transition: 'background 0.3s',
            position: 'relative'
        },
        notificationUnread: { 
            background: '#fef5e7' 
        },
        notificationHeader: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '6px'
        },
        notificationTitle: { 
            fontWeight: '600', 
            fontSize: '0.85rem', 
            color: '#0a2540',
            flex: 1
        },
        notificationMessage: { 
            fontSize: '0.75rem', 
            color: '#718096', 
            marginBottom: '6px',
            lineHeight: '1.4'
        },
        notificationDate: { 
            fontSize: '0.65rem', 
            color: '#a0aec0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
        },
        emptyMessage: { 
            padding: '30px 20px', 
            textAlign: 'center', 
            color: '#a0aec0', 
            fontSize: '0.8rem' 
        },
        markReadBtn: {
            background: 'none',
            border: 'none',
            color: '#c9a03d',
            fontSize: '0.6rem',
            cursor: 'pointer',
            padding: '2px 8px',
            borderRadius: '12px',
            transition: 'background 0.3s'
        },
        loadingContainer: {
            padding: '30px 20px',
            textAlign: 'center',
            color: '#a0aec0'
        }
    };

    // NE PAS AFFICHER LA CLOCHE POUR LES ENSEIGNANTS
    // La cloche n'est visible que pour la scolarité
    if (role !== 'scolarite') {
        return null;
    }

    return (
        <div style={styles.container}>
            <button 
                style={styles.bellButton}
                onClick={() => setShowDropdown(!showDropdown)}
                onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#e2e8f0';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'none';
                }}
                title="Notifications"
            >
                <FontAwesomeIcon icon={faBell} size="lg" />
                {unreadCount > 0 && (
                    <span style={styles.badge}>{unreadCount > 99 ? '99+' : unreadCount}</span>
                )}
            </button>

            {showDropdown && (
                <div style={styles.dropdown}>
                    <div style={styles.dropdownHeader}>
                        <h4 style={styles.dropdownTitle}>Notifications</h4>
                        {unreadCount > 0 && (
                            <button 
                                style={styles.markAllBtn}
                                onClick={markAllAsRead}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#e2e8f0';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'none';
                                }}
                            >
                                Tout marquer comme lu
                            </button>
                        )}
                    </div>
                    
                    {loading ? (
                        <div style={styles.loadingContainer}>
                            <FontAwesomeIcon icon={faSpinner} spin /> Chargement...
                        </div>
                    ) : notifications.length === 0 ? (
                        <div style={styles.emptyMessage}>
                            <FontAwesomeIcon icon={faBell} style={{ opacity: 0.5, marginBottom: '10px' }} />
                            <p>Aucune notification</p>
                        </div>
                    ) : (
                        notifications.map(notif => (
                            <div 
                                key={notif.id}
                                style={{
                                    ...styles.notificationItem,
                                    ...(notif.estLue ? {} : styles.notificationUnread)
                                }}
                                onClick={() => !notif.estLue && markAsRead(notif.id)}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#f7fafc';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = notif.estLue ? 'white' : '#fef5e7';
                                }}
                            >
                                <div style={styles.notificationHeader}>
                                    {getIconByType(notif.type)}
                                    <span style={styles.notificationTitle}>{notif.titre}</span>
                                </div>
                                <div style={styles.notificationMessage}>{notif.message}</div>
                                <div style={styles.notificationDate}>
                                    <span>{formatDate(notif.dateCreation)}</span>
                                    {!notif.estLue && (
                                        <button 
                                            style={styles.markReadBtn}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                markAsRead(notif.id);
                                            }}
                                        >
                                            Marquer comme lue
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default NotificationBell;