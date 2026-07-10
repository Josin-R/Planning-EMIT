// pages/Scolarite/GererUtilisateurs.jsx
import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faEdit, faTrash, faPlus, faSearch, faTimes, faSave, 
    faUsers, faUserShield, faChalkboardTeacher, faKey,
    faFilter, faDownload, faPrint, faSpinner, faEye, faEyeSlash,
    faArrowRight, faUserCog, faUserPlus, faInfoCircle,faEnvelope,
    faCalendar, faCheckCircle, faClock
} from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';
import utilisateurService from '../../services/utilisateurService';
import enseignantService from '../../services/enseignantService';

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

const GererUtilisateurs = () => {
    const [utilisateurs, setUtilisateurs] = useState([]);
    const [filteredUtilisateurs, setFilteredUtilisateurs] = useState([]);
    const [enseignants, setEnseignants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [passwordUserId, setPasswordUserId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRole, setSelectedRole] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [stats, setStats] = useState({ total: 0, scolariteCount: 0, enseignantCount: 0 });
    const [form, setForm] = useState({
        email: '',
        motDePasse: '',
        role: 'enseignant',
        referenceId: ''
    });

    const roles = [
        { value: 'scolarite', label: 'Scolarité', icon: faUserShield, color: C.navy },
        { value: 'enseignant', label: 'Enseignant', icon: faChalkboardTeacher, color: C.success }
    ];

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
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '24px'
        },
        statCard: (color) => ({
            background: 'white',
            padding: '18px 20px',
            borderRadius: '16px',
            border: `1px solid ${C.border}`,
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 4px 12px rgba(13,27,75,0.04)',
            transition: 'all 0.3s ease'
        }),
        statIcon: {
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.2rem'
        },
        statNumber: {
            fontSize: '1.8rem',
            fontWeight: '700',
            color: C.navy,
            margin: 0,
            lineHeight: 1.2
        },
        statLabel: {
            color: C.muted,
            fontSize: '0.8rem',
            margin: 0,
            fontWeight: '500'
        },
        filterBar: {
            background: 'white',
            border: `1px solid ${C.border}`,
            borderRadius: '16px',
            padding: '16px 20px',
            marginBottom: '24px',
            boxShadow: '0 4px 12px rgba(13,27,75,0.04)'
        },
        filterRow: {
            display: 'flex',
            gap: '16px',
            alignItems: 'center',
            flexWrap: 'wrap'
        },
        searchInput: {
            flex: 1,
            minWidth: '200px',
            padding: '10px 14px 10px 38px',
            background: '#F8FAFC',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            fontSize: '0.85rem',
            outline: 'none',
            transition: 'all 0.25s ease'
        },
        searchWrapper: {
            position: 'relative',
            flex: 1,
            minWidth: '200px'
        },
        searchIcon: {
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: C.muted,
            fontSize: '0.85rem'
        },
        filterSelect: {
            padding: '10px 14px',
            background: '#F8FAFC',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            fontSize: '0.85rem',
            minWidth: '160px',
            cursor: 'pointer',
            outline: 'none',
            transition: 'all 0.25s ease'
        },
        tableContainer: {
            background: 'white',
            borderRadius: '20px',
            border: `1px solid ${C.border}`,
            overflow: 'hidden',
            boxShadow: '0 8px 30px rgba(13,27,75,0.04)'
        },
        table: {
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.85rem'
        },
        th: {
            background: C.bgPage,
            color: C.navy,
            padding: '14px 16px',
            textAlign: 'left',
            fontWeight: '700',
            fontSize: '0.78rem',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            borderBottom: `2px solid ${C.border}`
        },
        td: {
            padding: '12px 16px',
            borderBottom: `1px solid ${C.border}`,
            color: C.textMuted,
            fontSize: '0.85rem'
        },
        roleBadge: (color) => ({
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.7rem',
            fontWeight: '600',
            color: 'white',
            background: color
        }),
        statusBadge: (statut) => ({
            display: 'inline-block',
            padding: '3px 10px',
            borderRadius: '12px',
            fontSize: '0.7rem',
            fontWeight: '600',
            background: statut === 'actif' ? `${C.success}18` : `${C.danger}18`,
            color: statut === 'actif' ? C.success : C.danger
        }),
        actionsCell: {
            display: 'flex',
            gap: '6px',
            flexWrap: 'wrap'
        },
        actionBtn: (color, bg = 'transparent') => ({
            padding: '6px 12px',
            background: bg,
            color: color,
            border: `1px solid ${color}25`,
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.72rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            transition: 'all 0.2s ease',
            fontWeight: '600'
        }),
        emptyState: {
            textAlign: 'center',
            padding: '60px 20px',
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
        // ─── MODAL ──────────────────────────────────────────────────────────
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
            width: '520px',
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
        formGroup: {
            marginBottom: '20px'
        },
        formLabel: {
            display: 'block',
            color: C.navy,
            fontWeight: '600',
            fontSize: '0.82rem',
            marginBottom: '6px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
        },
        formInput: {
            width: '100%',
            padding: '11px 14px',
            background: '#F8FAFC',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            fontSize: '0.9rem',
            boxSizing: 'border-box',
            outline: 'none',
            transition: 'all 0.25s ease'
        },
        formSelect: {
            width: '100%',
            padding: '11px 14px',
            background: '#F8FAFC',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            fontSize: '0.9rem',
            cursor: 'pointer',
            outline: 'none',
            transition: 'all 0.25s ease'
        },
        passwordWrapper: {
            display: 'flex',
            gap: '10px',
            alignItems: 'center'
        },
        passwordToggle: {
            background: 'none',
            border: 'none',
            color: C.muted,
            cursor: 'pointer',
            padding: '8px',
            fontSize: '1rem'
        },
        smallText: {
            display: 'block',
            marginTop: '4px',
            color: C.muted,
            fontSize: '0.7rem'
        },
        modalActions: {
            display: 'flex',
            gap: '12px',
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: `1px solid ${C.border}`
        },
        btnSave: {
            flex: 1,
            padding: '11px 18px',
            background: `linear-gradient(135deg, ${C.navy}, ${C.navyMid})`,
            color: C.sky,
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: '700',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 12px rgba(13,27,75,0.15)'
        },
        btnCancel: {
            flex: 1,
            padding: '11px 18px',
            background: 'transparent',
            color: C.muted,
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.3s ease'
        }
    };

    // ─── CHARGEMENT DES DONNÉES ────────────────────────────────────────────
    useEffect(() => {
        loadUtilisateurs();
        loadEnseignants();
        loadStatistics();
    }, []);

    useEffect(() => {
        filterUtilisateurs();
    }, [searchTerm, selectedRole, utilisateurs]);

    const filterUtilisateurs = () => {
        let filtered = [...utilisateurs];
        
        if (searchTerm) {
            filtered = filtered.filter(u =>
                u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.role?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        
        if (selectedRole) {
            filtered = filtered.filter(u => u.role === selectedRole);
        }
        
        setFilteredUtilisateurs(filtered);
    };

    const loadUtilisateurs = async () => {
        setLoading(true);
        try {
            const response = await utilisateurService.getAll();
            if (response.success) {
                setUtilisateurs(response.data || []);
                setFilteredUtilisateurs(response.data || []);
            } else {
                toast.error('Erreur chargement des utilisateurs');
            }
        } catch (error) {
            console.error('Erreur:', error);
            toast.error('Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    };

    const loadEnseignants = async () => {
        try {
            const response = await enseignantService.getAll();
            if (response.success) {
                setEnseignants(response.data || []);
            }
        } catch (error) {
            console.error('Erreur chargement enseignants:', error);
        }
    };

    const loadStatistics = async () => {
        try {
            const response = await utilisateurService.getStatistics();
            if (response.success) {
                setStats(response.data || { total: 0, scolariteCount: 0, enseignantCount: 0 });
            }
        } catch (error) {
            console.error('Erreur:', error);
        }
    };

    // ─── HANDLERS ────────────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!form.email) {
            toast.error('L\'email est requis');
            return;
        }
        
        if (!editingId && !form.motDePasse) {
            toast.error('Le mot de passe est requis');
            return;
        }
        
        if (!form.role) {
            toast.error('Le rôle est requis');
            return;
        }

        setLoading(true);
        try {
            let response;
            if (editingId) {
                response = await utilisateurService.update(editingId, {
                    email: form.email,
                    role: form.role,
                    referenceId: form.referenceId ? parseInt(form.referenceId) : null
                });
                if (response.success) {
                    toast.success('Utilisateur modifié avec succès');
                }
            } else {
                response = await utilisateurService.create({
                    email: form.email,
                    motDePasse: form.motDePasse,
                    role: form.role,
                    referenceId: form.referenceId ? parseInt(form.referenceId) : null
                });
                if (response.success) {
                    toast.success('Utilisateur créé avec succès');
                }
            }
            
            if (response.success) {
                setShowModal(false);
                setEditingId(null);
                setForm({ email: '', motDePasse: '', role: 'enseignant', referenceId: '' });
                loadUtilisateurs();
                loadStatistics();
            } else {
                toast.error(response.message || 'Erreur lors de l\'opération');
            }
        } catch (error) {
            console.error('Erreur:', error);
            toast.error('Erreur lors de l\'opération');
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (!newPassword || newPassword.length < 6) {
            toast.error('Le mot de passe doit contenir au moins 6 caractères');
            return;
        }

        setLoading(true);
        try {
            const response = await utilisateurService.changePassword(passwordUserId, newPassword);
            if (response.success) {
                toast.success('Mot de passe modifié avec succès');
                setShowPasswordModal(false);
                setNewPassword('');
                setPasswordUserId(null);
                setShowPassword(false);
            } else {
                toast.error(response.message || 'Erreur lors du changement de mot de passe');
            }
        } catch (error) {
            console.error('Erreur:', error);
            toast.error('Erreur lors du changement de mot de passe');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, email) => {
        if (window.confirm(`⚠️ Êtes-vous sûr de vouloir supprimer l'utilisateur "${email}" ?`)) {
            setLoading(true);
            try {
                const response = await utilisateurService.delete(id);
                if (response.success) {
                    toast.success('Utilisateur supprimé avec succès');
                    loadUtilisateurs();
                    loadStatistics();
                } else {
                    toast.error(response.message || 'Erreur lors de la suppression');
                }
            } catch (error) {
                console.error('Erreur:', error);
                toast.error('Erreur lors de la suppression');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleEdit = (utilisateur) => {
        setForm({
            email: utilisateur.email || '',
            motDePasse: '',
            role: utilisateur.role || 'enseignant',
            referenceId: utilisateur.referenceId?.toString() || ''
        });
        setEditingId(utilisateur.id);
        setShowModal(true);
    };

    const handleOpenPasswordModal = (id) => {
        setPasswordUserId(id);
        setNewPassword('');
        setShowPasswordModal(true);
        setShowPassword(false);
    };

    const openCreateModal = () => {
        setEditingId(null);
        setForm({ email: '', motDePasse: '', role: 'enseignant', referenceId: '' });
        setShowModal(true);
        setShowPassword(false);
    };

    const handleExport = () => {
        const csv = [
            ['ID', 'Email', 'Rôle', 'Référence ID', 'Date création', 'Statut'],
            ...filteredUtilisateurs.map(u => [
                u.id, 
                u.email, 
                u.role === 'scolarite' ? 'Scolarité' : 'Enseignant', 
                u.referenceId || '', 
                u.createdAt ? new Date(u.createdAt).toLocaleDateString('fr-FR') : '',
                u.statut || 'actif'
            ])
        ].map(row => row.join(',')).join('\n');
        
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', `utilisateurs_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Exportation terminée');
    };

    const handlePrint = () => {
        window.print();
    };

    const getRoleInfo = (role) => {
        return roles.find(r => r.value === role) || roles[1];
    };

    // ─── RENDU ──────────────────────────────────────────────────────────────
    if (loading && utilisateurs.length === 0) {
        return (
            <div style={styles.container}>
                <div style={styles.loadingContainer}>
                    <FontAwesomeIcon icon={faSpinner} spin style={styles.spinner} />
                    <p style={{ color: C.muted, fontSize: '1rem' }}>Chargement des utilisateurs...</p>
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
                    .btn-hover:active { transform: translateY(0); }
                    .row-hover:hover { background: rgba(137,196,225,0.05); }
                    input:focus, select:focus { 
                        outline: none; 
                        border-color: ${C.sky} !important; 
                        box-shadow: 0 0 0 3px rgba(137,196,225,0.2); 
                    }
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
                        <FontAwesomeIcon icon={faUsers} style={{ color: C.sky }} />
                        Gestion des utilisateurs
                    </h1>
                    <p style={styles.subtitle}>Gérez les comptes utilisateurs de l'application</p>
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
                        style={styles.btn(C.navy, 'white')} 
                        onClick={openCreateModal} 
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={faPlus} /> Nouvel utilisateur
                    </button>
                </div>
            </div>

            {/* ─── STATS ─── */}
            <div style={styles.statsRow}>
                {[
                    { icon: faUsers, val: stats.total, label: 'Total utilisateurs', color: C.navy, bg: `${C.navy}15` },
                    { icon: faUserShield, val: stats.scolariteCount, label: 'Scolarité', color: C.sky, bg: `${C.sky}15` },
                    { icon: faChalkboardTeacher, val: stats.enseignantCount, label: 'Enseignants', color: C.success, bg: `${C.success}15` },
                    { icon: faUserPlus, val: filteredUtilisateurs.length, label: 'Affichés', color: C.warning, bg: `${C.warning}15` },
                ].map((s, i) => (
                    <div key={i} style={styles.statCard(s.color)} className="card-hover">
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

            {/* ─── FILTRES ─── */}
            <div style={styles.filterBar}>
                <div style={styles.filterRow}>
                    <div style={styles.searchWrapper}>
                        <FontAwesomeIcon icon={faSearch} style={styles.searchIcon} />
                        <input
                            type="text"
                            placeholder="Rechercher par email ou rôle..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={styles.searchInput}
                        />
                    </div>
                    <select 
                        style={styles.filterSelect} 
                        value={selectedRole} 
                        onChange={(e) => setSelectedRole(e.target.value)}
                    >
                        <option value="">Tous les rôles</option>
                        {roles.map(r => (
                            <option key={r.value} value={r.value}>{r.label}</option>
                        ))}
                    </select>
                    <button 
                        style={styles.btn('white', C.navy)} 
                        onClick={() => {
                            setSelectedRole('');
                            setSearchTerm('');
                        }}
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={faTimes} /> Effacer
                    </button>
                </div>
            </div>

            {/* ─── TABLE ─── */}
            <div style={styles.tableContainer}>
                {filteredUtilisateurs.length === 0 ? (
                    <div style={styles.emptyState}>
                        <div style={styles.emptyIcon}><FontAwesomeIcon icon={faUsers} /></div>
                        <h3 style={styles.emptyTitle}>Aucun utilisateur trouvé</h3>
                        <p>Cliquez sur "Nouvel utilisateur" pour en créer un</p>
                    </div>
                ) : (
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>ID</th>
                                <th style={styles.th}>Email</th>
                                <th style={styles.th}>Rôle</th>
                                <th style={styles.th}>Référence</th>
                                <th style={styles.th}>Statut</th>
                                <th style={styles.th}>Création</th>
                                <th style={styles.th}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUtilisateurs.map((utilisateur) => {
                                const roleInfo = getRoleInfo(utilisateur.role);
                                return (
                                    <tr key={utilisateur.id} className="row-hover">
                                        <td style={{ ...styles.td, color: C.navy, fontWeight: '700', fontFamily: 'monospace' }}>
                                            {utilisateur.id}
                                        </td>
                                        <td style={styles.td}>{utilisateur.email}</td>
                                        <td style={styles.td}>
                                            <span style={styles.roleBadge(roleInfo.color)}>
                                                <FontAwesomeIcon icon={roleInfo.icon} /> {roleInfo.label}
                                            </span>
                                        </td>
                                        <td style={styles.td}>
                                            {utilisateur.referenceId ? (
                                                <span style={{ color: C.navy, fontWeight: '600' }}>
                                                    #{utilisateur.referenceId}
                                                </span>
                                            ) : '-'}
                                        </td>
                                        <td style={styles.td}>
                                            <span style={styles.statusBadge(utilisateur.statut || 'actif')}>
                                                {utilisateur.statut || 'actif'}
                                            </span>
                                        </td>
                                        <td style={styles.td}>
                                            {utilisateur.createdAt ? 
                                                new Date(utilisateur.createdAt).toLocaleDateString('fr-FR') : 
                                                '-'
                                            }
                                        </td>
                                        <td style={styles.td}>
                                            <div style={styles.actionsCell}>
                                                <button 
                                                    style={styles.actionBtn(C.navy, `${C.navy}10`)} 
                                                    onClick={() => handleEdit(utilisateur)}
                                                    className="btn-hover"
                                                    title="Modifier"
                                                >
                                                    <FontAwesomeIcon icon={faEdit} /> Modifier
                                                </button>
                                                <button 
                                                    style={styles.actionBtn(C.info, `${C.info}10`)} 
                                                    onClick={() => handleOpenPasswordModal(utilisateur.id)}
                                                    className="btn-hover"
                                                    title="Changer mot de passe"
                                                >
                                                    <FontAwesomeIcon icon={faKey} /> MDP
                                                </button>
                                                <button 
                                                    style={styles.actionBtn(C.danger, `${C.danger}10`)} 
                                                    onClick={() => handleDelete(utilisateur.id, utilisateur.email)}
                                                    className="btn-hover"
                                                    title="Supprimer"
                                                >
                                                    <FontAwesomeIcon icon={faTrash} /> Supprimer
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* ─── MODAL AJOUT/MODIFICATION ─── */}
            {showModal && (
                <div style={styles.modalOverlay} onClick={() => setShowModal(false)} className="no-print">
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>
                                <FontAwesomeIcon icon={editingId ? faEdit : faUserPlus} />
                                {editingId ? 'Modifier l\'utilisateur' : 'Ajouter un utilisateur'}
                            </h3>
                            <button
                                style={styles.closeBtn}
                                onClick={() => setShowModal(false)}
                                onMouseEnter={(e) => e.currentTarget.style.color = C.danger}
                                onMouseLeave={(e) => e.currentTarget.style.color = C.border}
                            >
                                <FontAwesomeIcon icon={faTimes} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} style={styles.modalBody}>
                            <div style={styles.formGroup}>
                                <label style={styles.formLabel}>
                                    <FontAwesomeIcon icon={faEnvelope} style={{ marginRight: '6px', color: C.sky }} />
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    style={styles.formInput}
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    placeholder="exemple@emit.edu"
                                    required
                                />
                            </div>

                            {!editingId && (
                                <div style={styles.formGroup}>
                                    <label style={styles.formLabel}>
                                        <FontAwesomeIcon icon={faKey} style={{ marginRight: '6px', color: C.sky }} />
                                        Mot de passe *
                                    </label>
                                    <div style={styles.passwordWrapper}>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            style={{ ...styles.formInput, flex: 1 }}
                                            value={form.motDePasse}
                                            onChange={(e) => setForm({ ...form, motDePasse: e.target.value })}
                                            placeholder="••••••••"
                                            required
                                            minLength="6"
                                        />
                                        <button
                                            type="button"
                                            style={styles.passwordToggle}
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                                        </button>
                                    </div>
                                    <small style={styles.smallText}>Minimum 6 caractères</small>
                                </div>
                            )}

                            <div style={styles.formGroup}>
                                <label style={styles.formLabel}>
                                    <FontAwesomeIcon icon={faUserCog} style={{ marginRight: '6px', color: C.sky }} />
                                    Rôle *
                                </label>
                                <select
                                    style={styles.formSelect}
                                    value={form.role}
                                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                                    required
                                >
                                    {roles.map(r => (
                                        <option key={r.value} value={r.value}>{r.label}</option>
                                    ))}
                                </select>
                            </div>

                            {form.role === 'enseignant' && (
                                <div style={styles.formGroup}>
                                    <label style={styles.formLabel}>
                                        <FontAwesomeIcon icon={faChalkboardTeacher} style={{ marginRight: '6px', color: C.sky }} />
                                        Enseignant associé
                                    </label>
                                    <select
                                        style={styles.formSelect}
                                        value={form.referenceId}
                                        onChange={(e) => setForm({ ...form, referenceId: e.target.value })}
                                    >
                                        <option value="">-- Aucun --</option>
                                        {enseignants.map(e => (
                                            <option key={e.id} value={e.id}>
                                                {e.nom} {e.prenom} ({e.email})
                                            </option>
                                        ))}
                                    </select>
                                    <small style={styles.smallText}>Liez cet utilisateur à un enseignant existant</small>
                                </div>
                            )}

                            <div style={styles.modalActions}>
                                <button 
                                    type="submit" 
                                    style={styles.btnSave} 
                                    disabled={loading}
                                    className="btn-hover"
                                >
                                    {loading ? (
                                        <><FontAwesomeIcon icon={faSpinner} spin /> Enregistrement...</>
                                    ) : (
                                        <><FontAwesomeIcon icon={faSave} /> Enregistrer</>
                                    )}
                                </button>
                                <button 
                                    type="button" 
                                    style={styles.btnCancel} 
                                    onClick={() => setShowModal(false)}
                                    className="btn-hover"
                                >
                                    <FontAwesomeIcon icon={faTimes} /> Annuler
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ─── MODAL CHANGEMENT MOT DE PASSE ─── */}
            {showPasswordModal && (
                <div style={styles.modalOverlay} onClick={() => setShowPasswordModal(false)} className="no-print">
                    <div style={{ ...styles.modalContent, width: '450px' }} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>
                                <FontAwesomeIcon icon={faKey} />
                                Changer le mot de passe
                            </h3>
                            <button
                                style={styles.closeBtn}
                                onClick={() => setShowPasswordModal(false)}
                                onMouseEnter={(e) => e.currentTarget.style.color = C.danger}
                                onMouseLeave={(e) => e.currentTarget.style.color = C.border}
                            >
                                <FontAwesomeIcon icon={faTimes} />
                            </button>
                        </div>

                        <form onSubmit={(e) => { e.preventDefault(); handleChangePassword(); }} style={styles.modalBody}>
                            <div style={styles.formGroup}>
                                <label style={styles.formLabel}>
                                    <FontAwesomeIcon icon={faKey} style={{ marginRight: '6px', color: C.sky }} />
                                    Nouveau mot de passe *
                                </label>
                                <div style={styles.passwordWrapper}>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        style={{ ...styles.formInput, flex: 1 }}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="••••••••"
                                        required
                                        minLength="6"
                                    />
                                    <button
                                        type="button"
                                        style={styles.passwordToggle}
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                                    </button>
                                </div>
                                <small style={styles.smallText}>Minimum 6 caractères</small>
                            </div>

                            <div style={styles.modalActions}>
                                <button 
                                    type="submit" 
                                    style={styles.btnSave} 
                                    disabled={loading}
                                    className="btn-hover"
                                >
                                    {loading ? (
                                        <><FontAwesomeIcon icon={faSpinner} spin /> Changement...</>
                                    ) : (
                                        <><FontAwesomeIcon icon={faSave} /> Changer</>
                                    )}
                                </button>
                                <button 
                                    type="button" 
                                    style={styles.btnCancel} 
                                    onClick={() => setShowPasswordModal(false)}
                                    className="btn-hover"
                                >
                                    <FontAwesomeIcon icon={faTimes} /> Annuler
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GererUtilisateurs;