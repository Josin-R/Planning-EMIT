// pages/Scolarite/GererDemandes.jsx
import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faCheck, faTimes, faSpinner, faUsers, faEye, 
    faEnvelope, faPhone, faCalendar, faComment,
    faCheckCircle, faTimesCircle, faClock, faUserPlus,
    faInfoCircle, faExclamationTriangle, faUserTag,
    faIdCard, faUser
} from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';
import api from '../../services/api';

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

const GererDemandes = () => {
    const [demandes, setDemandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDemande, setSelectedDemande] = useState(null);
    const [commentaire, setCommentaire] = useState('');
    const [activeTab, setActiveTab] = useState('en_attente');
    const [stats, setStats] = useState({ en_attente: 0, accepte: 0, refuse: 0 });

    useEffect(() => {
        loadDemandes();
    }, [activeTab]);

    const loadDemandes = async () => {
        setLoading(true);
        try {
            const url = activeTab === 'en_attente' 
                ? '/Auth/demandes-en-attente' 
                : '/Auth/demandes-traitees';
            const response = await api.get(url);
            if (response.data.success) {
                const data = response.data.data || [];
                setDemandes(data);
                
                // Calculer les stats
                const statsData = {
                    en_attente: data.filter(d => d.statut === 'en_attente').length,
                    accepte: data.filter(d => d.statut === 'accepté').length,
                    refuse: data.filter(d => d.statut === 'refusé').length
                };
                setStats(statsData);
            }
        } catch (error) {
            toast.error('Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    };

    const traiterDemande = async (demandeId, action) => {
        if (action === 'refuser' && !commentaire.trim()) {
            toast.error('Veuillez fournir un commentaire pour le refus');
            return;
        }

        try {
            const response = await api.post('/Auth/traiter-demande', {
                demandeId,
                action,
                commentaire: action === 'refuser' ? commentaire : null
            });

            if (response.data.success) {
                toast.success(response.data.message);
                loadDemandes();
                setSelectedDemande(null);
                setCommentaire('');
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            toast.error('Erreur lors du traitement');
        }
    };

    const getStatutBadge = (statut) => {
        switch(statut) {
            case 'en_attente':
                return { color: C.warning, icon: faClock, text: 'En attente' };
            case 'accepté':
                return { color: C.success, icon: faCheckCircle, text: 'Accepté' };
            case 'refusé':
                return { color: C.danger, icon: faTimesCircle, text: 'Refusé' };
            default:
                return { color: C.muted, icon: faClock, text: statut };
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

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
        tabs: {
            display: 'flex',
            gap: '8px',
            background: 'white',
            padding: '4px',
            borderRadius: '12px',
            border: `2px solid ${C.border}`
        },
        tab: (isActive) => ({
            padding: '10px 20px',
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
        statsRow: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginBottom: '24px'
        },
        statCard: (color) => ({
            background: 'white',
            padding: '16px 20px',
            borderRadius: '16px',
            border: `1px solid ${C.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 12px rgba(13,27,75,0.04)'
        }),
        statLabel: {
            color: C.muted,
            fontSize: '0.8rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
        },
        statValue: (color) => ({
            fontSize: '1.8rem',
            fontWeight: '700',
            color: color
        }),
        grid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
            gap: '20px'
        },
        card: {
            background: 'white',
            borderRadius: '20px',
            overflow: 'hidden',
            border: `1px solid ${C.border}`,
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 20px rgba(13,27,75,0.03)'
        },
        cardHeader: {
            padding: '16px 20px',
            background: C.bgPage,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: `1px solid ${C.border}`
        },
        badge: (color) => ({
            padding: '4px 14px',
            borderRadius: '20px',
            fontSize: '0.7rem',
            fontWeight: '600',
            color: 'white',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: color
        }),
        date: {
            color: C.muted,
            fontSize: '0.7rem',
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
        },
        cardBody: {
            padding: '20px'
        },
        enseignantName: {
            fontSize: '1.1rem',
            fontWeight: '700',
            color: C.navy,
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        },
        infoRow: {
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '10px',
            color: C.muted,
            fontSize: '0.85rem'
        },
        infoStrong: {
            color: C.navy,
            fontWeight: '600'
        },
        cardActions: {
            padding: '15px 20px',
            borderTop: `1px solid ${C.border}`,
            display: 'flex',
            gap: '10px',
            background: C.bgPage
        },
        btn: (bg, color = 'white') => ({
            flex: 1,
            background: bg,
            color: color,
            border: 'none',
            padding: '10px 14px',
            borderRadius: '10px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '0.85rem',
            fontWeight: '600',
            transition: 'all 0.3s ease',
            boxShadow: bg !== 'transparent' ? '0 4px 12px rgba(13,27,75,0.1)' : 'none'
        }),
        modalOverlay: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(13,27,75,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(6px)',
            padding: '16px'
        },
        modalContent: {
            background: 'white',
            borderRadius: '20px',
            width: '480px',
            maxWidth: '92%',
            maxHeight: '90vh',
            overflowY: 'auto',
            border: `1.5px solid ${C.border}`,
            animation: 'fadeIn 0.3s ease',
            boxShadow: '0 20px 60px rgba(13,27,75,0.2)'
        },
        modalHeader: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '18px 24px',
            borderBottom: `1px solid ${C.border}`,
            background: `linear-gradient(135deg, ${C.navy}, ${C.navyMid})`,
            borderRadius: '20px 20px 0 0'
        },
        modalTitle: {
            color: C.sky,
            fontSize: '1.15rem',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: '700'
        },
        closeBtn: {
            background: 'none',
            border: 'none',
            color: C.border,
            cursor: 'pointer',
            fontSize: '1.1rem',
            transition: 'color 0.2s'
        },
        modalBody: {
            padding: '24px'
        },
        modalInfo: {
            background: C.bgPage,
            padding: '16px',
            borderRadius: '12px',
            marginBottom: '20px',
            border: `1px solid ${C.border}`
        },
        modalInfoRow: {
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '6px 0',
            color: C.muted,
            fontSize: '0.9rem'
        },
        modalInfoLabel: {
            fontWeight: '600',
            color: C.navy,
            minWidth: '80px'
        },
        textarea: {
            width: '100%',
            padding: '12px 16px',
            background: '#F8FAFC',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            fontSize: '0.9rem',
            resize: 'vertical',
            minHeight: '80px',
            outline: 'none',
            transition: 'all 0.25s ease',
            boxSizing: 'border-box',
            fontFamily: 'inherit'
        },
        modalActions: {
            display: 'flex',
            gap: '10px',
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: `1px solid ${C.border}`,
            flexWrap: 'wrap'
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
        emptyState: {
            textAlign: 'center',
            padding: '80px 20px',
            background: 'white',
            borderRadius: '20px',
            border: `1px solid ${C.border}`,
            color: C.muted
        },
        emptyIcon: {
            fontSize: '56px',
            color: C.sky,
            opacity: 0.5,
            marginBottom: '20px'
        },
        emptyTitle: {
            color: C.navy,
            fontSize: '1.2rem',
            fontWeight: '700',
            marginBottom: '8px'
        }
    };

    if (loading) {
        return (
            <div style={styles.container}>
                <div style={styles.loadingContainer}>
                    <FontAwesomeIcon icon={faSpinner} spin style={styles.spinner} />
                    <p style={{ color: C.muted, fontSize: '1rem' }}>Chargement des demandes...</p>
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
                    .card-hover:hover {
                        transform: translateY(-4px);
                        box-shadow: 0 8px 30px rgba(13,27,75,0.12) !important;
                    }
                    .btn-hover:hover {
                        transform: translateY(-2px);
                        box-shadow: 0 6px 16px rgba(13,27,75,0.2) !important;
                    }
                    .btn-hover:active {
                        transform: translateY(0);
                    }
                    textarea:focus {
                        outline: none;
                        border-color: ${C.sky} !important;
                        box-shadow: 0 0 0 3px rgba(137,196,225,0.2);
                    }
                `}
            </style>

            {/* ─── HEADER ─── */}
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>
                        <FontAwesomeIcon icon={faUsers} style={{ color: C.sky }} />
                        Gestion des demandes
                    </h1>
                    <p style={styles.subtitle}>Gérez les demandes d'inscription des enseignants</p>
                </div>
                <div style={styles.tabs}>
                    <button 
                        onClick={() => setActiveTab('en_attente')}
                        style={styles.tab(activeTab === 'en_attente')}
                    >
                        <FontAwesomeIcon icon={faClock} /> En attente ({stats.en_attente})
                    </button>
                    <button 
                        onClick={() => setActiveTab('traitees')}
                        style={styles.tab(activeTab === 'traitees')}
                    >
                        <FontAwesomeIcon icon={faCheckCircle} /> Traitées ({stats.accepte + stats.refuse})
                    </button>
                </div>
            </div>

            {/* ─── STATS ─── */}
            {activeTab === 'en_attente' && (
                <div style={styles.statsRow}>
                    <div style={styles.statCard(C.warning)}>
                        <span style={styles.statLabel}>
                            <FontAwesomeIcon icon={faClock} style={{ marginRight: '6px' }} />
                            En attente
                        </span>
                        <span style={styles.statValue(C.warning)}>{stats.en_attente}</span>
                    </div>
                    <div style={styles.statCard(C.success)}>
                        <span style={styles.statLabel}>
                            <FontAwesomeIcon icon={faCheckCircle} style={{ marginRight: '6px' }} />
                            Acceptées
                        </span>
                        <span style={styles.statValue(C.success)}>{stats.accepte}</span>
                    </div>
                    <div style={styles.statCard(C.danger)}>
                        <span style={styles.statLabel}>
                            <FontAwesomeIcon icon={faTimesCircle} style={{ marginRight: '6px' }} />
                            Refusées
                        </span>
                        <span style={styles.statValue(C.danger)}>{stats.refuse}</span>
                    </div>
                </div>
            )}

            {/* ─── LISTE ─── */}
            {demandes.length === 0 ? (
                <div style={styles.emptyState}>
                    <FontAwesomeIcon icon={faUserPlus} style={styles.emptyIcon} />
                    <h3 style={styles.emptyTitle}>Aucune demande trouvée</h3>
                    <p>
                        {activeTab === 'en_attente' 
                            ? 'Aucune demande d\'inscription en attente' 
                            : 'Aucune demande traitée'}
                    </p>
                </div>
            ) : (
                <div style={styles.grid}>
                    {demandes.map(demande => {
                        const statutInfo = getStatutBadge(demande.statut);
                        return (
                            <div key={demande.id} style={styles.card} className="card-hover">
                                <div style={styles.cardHeader}>
                                    <span style={styles.badge(statutInfo.color)}>
                                        <FontAwesomeIcon icon={statutInfo.icon} /> {statutInfo.text}
                                    </span>
                                    <span style={styles.date}>
                                        <FontAwesomeIcon icon={faCalendar} /> {formatDate(demande.dateDemande)}
                                    </span>
                                </div>
                                <div style={styles.cardBody}>
                                    <div style={styles.enseignantName}>
                                        <FontAwesomeIcon icon={faUser} style={{ color: C.sky }} />
                                        {demande.titre} {demande.nom} {demande.prenom}
                                    </div>
                                    <div style={styles.infoRow}>
                                        <FontAwesomeIcon icon={faEnvelope} style={{ color: C.sky }} />
                                        {demande.email}
                                    </div>
                                    {demande.telephone && (
                                        <div style={styles.infoRow}>
                                            <FontAwesomeIcon icon={faPhone} style={{ color: C.sky }} />
                                            {demande.telephone}
                                        </div>
                                    )}
                                    {demande.dateTraitement && (
                                        <div style={styles.infoRow}>
                                            <FontAwesomeIcon icon={faCalendar} style={{ color: C.sky }} />
                                            Traité le <strong style={styles.infoStrong}>{formatDate(demande.dateTraitement)}</strong>
                                        </div>
                                    )}
                                    {demande.commentaire && (
                                        <div style={styles.infoRow}>
                                            <FontAwesomeIcon icon={faComment} style={{ color: C.sky }} />
                                            {demande.commentaire}
                                        </div>
                                    )}
                                </div>
                                {activeTab === 'en_attente' && (
                                    <div style={styles.cardActions}>
                                        <button 
                                            onClick={() => {
                                                setSelectedDemande(demande);
                                                setCommentaire('');
                                            }} 
                                            style={styles.btn(C.navy, 'white')}
                                            className="btn-hover"
                                        >
                                            <FontAwesomeIcon icon={faEye} /> Voir
                                        </button>
                                        <button 
                                            onClick={() => traiterDemande(demande.id, 'accepter')} 
                                            style={styles.btn(C.success, 'white')}
                                            className="btn-hover"
                                        >
                                            <FontAwesomeIcon icon={faCheck} /> Accepter
                                        </button>
                                        <button 
                                            onClick={() => {
                                                setSelectedDemande(demande);
                                                setCommentaire('');
                                            }} 
                                            style={styles.btn(C.danger, 'white')}
                                            className="btn-hover"
                                        >
                                            <FontAwesomeIcon icon={faTimes} /> Refuser
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* ─── MODAL DE TRAITEMENT ─── */}
            {selectedDemande && (
                <div style={styles.modalOverlay} onClick={() => setSelectedDemande(null)}>
                    <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>
                                <FontAwesomeIcon icon={faUserPlus} />
                                Traiter la demande
                            </h3>
                            <button
                                style={styles.closeBtn}
                                onClick={() => setSelectedDemande(null)}
                                onMouseEnter={(e) => e.currentTarget.style.color = C.danger}
                                onMouseLeave={(e) => e.currentTarget.style.color = C.border}
                            >
                                <FontAwesomeIcon icon={faTimes} />
                            </button>
                        </div>

                        <div style={styles.modalBody}>
                            <div style={styles.modalInfo}>
                                <div style={styles.modalInfoRow}>
                                    <span style={styles.modalInfoLabel}>
                                        <FontAwesomeIcon icon={faUser} style={{ marginRight: '6px', color: C.sky }} />
                                        Enseignant
                                    </span>
                                    <span>{selectedDemande.titre} {selectedDemande.nom} {selectedDemande.prenom}</span>
                                </div>
                                <div style={styles.modalInfoRow}>
                                    <span style={styles.modalInfoLabel}>
                                        <FontAwesomeIcon icon={faEnvelope} style={{ marginRight: '6px', color: C.sky }} />
                                        Email
                                    </span>
                                    <span>{selectedDemande.email}</span>
                                </div>
                                {selectedDemande.telephone && (
                                    <div style={styles.modalInfoRow}>
                                        <span style={styles.modalInfoLabel}>
                                            <FontAwesomeIcon icon={faPhone} style={{ marginRight: '6px', color: C.sky }} />
                                            Téléphone
                                        </span>
                                        <span>{selectedDemande.telephone}</span>
                                    </div>
                                )}
                                {selectedDemande.dateDemande && (
                                    <div style={styles.modalInfoRow}>
                                        <span style={styles.modalInfoLabel}>
                                            <FontAwesomeIcon icon={faCalendar} style={{ marginRight: '6px', color: C.sky }} />
                                            Date
                                        </span>
                                        <span>{formatDate(selectedDemande.dateDemande)}</span>
                                    </div>
                                )}
                            </div>

                            <div style={{ marginBottom: '8px' }}>
                                <label style={{ color: C.navy, fontWeight: '600', fontSize: '0.85rem', display: 'block', marginBottom: '6px' }}>
                                    <FontAwesomeIcon icon={faComment} style={{ marginRight: '6px', color: C.sky }} />
                                    Commentaire <span style={{ color: C.danger }}>(obligatoire pour un refus)</span>
                                </label>
                                <textarea 
                                    placeholder="Ajoutez un commentaire pour le traitement de cette demande..." 
                                    value={commentaire} 
                                    onChange={e => setCommentaire(e.target.value)} 
                                    rows="4" 
                                    style={styles.textarea}
                                />
                            </div>

                            <div style={styles.modalActions}>
                                <button 
                                    onClick={() => traiterDemande(selectedDemande.id, 'accepter')} 
                                    style={styles.btn(C.success, 'white')}
                                    className="btn-hover"
                                >
                                    <FontAwesomeIcon icon={faCheck} /> Accepter
                                </button>
                                <button 
                                    onClick={() => traiterDemande(selectedDemande.id, 'refuser')} 
                                    style={styles.btn(C.danger, 'white')}
                                    className="btn-hover"
                                >
                                    <FontAwesomeIcon icon={faTimes} /> Refuser
                                </button>
                                <button 
                                    onClick={() => setSelectedDemande(null)} 
                                    style={styles.btn('transparent', C.navy)}
                                    className="btn-hover"
                                >
                                    <FontAwesomeIcon icon={faTimes} /> Annuler
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GererDemandes;