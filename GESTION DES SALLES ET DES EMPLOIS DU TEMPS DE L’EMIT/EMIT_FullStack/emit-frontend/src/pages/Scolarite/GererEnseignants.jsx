// pages/Scolarite/GererEnseignants.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faEdit, faTrash, faPlus, faTimes, faSave, faSearch, 
    faChalkboardTeacher, faEnvelope, faPhone, faUser, 
    faFilter, faDownload, faPrint, faUserTie, 
    faUserMd, faUserGraduate, faAddressCard, faSpinner,
    faEye, faUsers
} from '@fortawesome/free-solid-svg-icons';
import api from '../../services/api';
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

const titreColors = {
    'Dr': '#1565c0',
    'Mr': '#2e7d32',
    'Mme': '#6a1b9a',
    'Pr': '#e65100',
};

const GererEnseignants = () => {
    const [enseignants, setEnseignants] = useState([]);
    const [filteredEnseignants, setFilteredEnseignants] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ titre: '', nom: '', prenom: '', nomAppel: '', email: '', telephone: '' });
    const [formErrors, setFormErrors] = useState({});
    const [editingId, setEditingId] = useState(null);

    const titres = [
        { value: 'Dr', label: 'Dr', icon: faUserMd },
        { value: 'Mr', label: 'Mr', icon: faUser },
        { value: 'Mme', label: 'Mme', icon: faUserGraduate },
        { value: 'Pr', label: 'Pr', icon: faUserTie },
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
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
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
        searchWrapper: {
            position: 'relative',
            flex: 1,
            minWidth: '200px'
        },
        searchInput: {
            width: '100%',
            padding: '10px 14px 10px 38px',
            background: '#F8FAFC',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            fontSize: '0.85rem',
            outline: 'none',
            transition: 'all 0.25s ease',
            boxSizing: 'border-box'
        },
        searchIcon: {
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: C.muted,
            fontSize: '0.85rem'
        },
        clearSearch: {
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            cursor: 'pointer',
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
            minWidth: '140px',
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
            fontSize: '0.85rem',
            verticalAlign: 'middle'
        },
        idCell: {
            color: C.navy,
            fontWeight: '700',
            fontFamily: 'monospace',
            fontSize: '0.78rem'
        },
        titreBadge: (color) => ({
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 12px',
            borderRadius: '16px',
            fontSize: '0.7rem',
            fontWeight: '700',
            color: 'white',
            background: color
        }),
        enseignantInfo: {
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
        },
        enseignantAvatar: (color) => ({
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '0.8rem',
            background: color
        }),
        nomappelBadge: {
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 12px',
            borderRadius: '16px',
            fontSize: '0.7rem',
            fontWeight: '600',
            background: 'rgba(13,27,75,0.08)',
            color: C.navy
        },
        emailInfo: {
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: C.success,
            fontSize: '0.78rem'
        },
        phoneInfo: {
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: C.warning,
            fontSize: '0.78rem'
        },
        noPhone: {
            color: C.muted,
            fontStyle: 'italic',
            fontSize: '0.72rem'
        },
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
            width: '580px',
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
            marginBottom: '18px'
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
        formRow: {
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px'
        },
        titresGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '10px'
        },
        titreRadio: (isSelected) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            padding: '9px 12px',
            background: isSelected ? 'rgba(137,196,225,0.15)' : '#F8FAFC',
            borderRadius: '10px',
            border: `2px solid ${isSelected ? C.sky : C.border}`,
            transition: 'all 0.3s ease',
            fontSize: '0.82rem',
            color: isSelected ? C.navy : C.muted,
            fontWeight: isSelected ? '600' : '400'
        }),
        errorText: {
            display: 'block',
            color: C.danger,
            fontSize: '0.72rem',
            marginTop: '4px'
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

    // ─── FILTRES ─────────────────────────────────────────────────────────────
    const filterLettersOnly = v => v.replace(/[^A-Za-zÀ-ÿ\s]/g, '');
    const filterNumbersOnly = v => v.replace(/\D/g, '');

    const validateField = (name, value) => {
        const lettersOnly = /^[A-Za-zÀ-ÿ\s]*$/;
        switch(name) {
            case 'nom': 
                return !value.trim() ? 'Requis' : value.trim().length < 2 ? 'Min 2 caractères' : !lettersOnly.test(value) ? 'Lettres seulement' : '';
            case 'prenom': 
                return !value.trim() ? 'Requis' : value.trim().length < 2 ? 'Min 2 caractères' : !lettersOnly.test(value) ? 'Lettres seulement' : '';
            case 'nomAppel': 
                return !value.trim() ? 'Requis' : value.trim().length < 2 ? 'Min 2 caractères' : !lettersOnly.test(value) ? 'Lettres seulement' : '';
            case 'email': 
                if (!value.trim()) return 'Requis'; 
                return /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/.test(value) ? '' : 'Format invalide';
            case 'telephone': 
                if (value && value.length > 0 && value.length < 9) return '9-10 chiffres requis'; 
                if (value && value.length > 10) return 'Max 10 chiffres'; 
                return '';
            default: return '';
        }
    };

    const handleNomChange = e => { 
        const v = filterLettersOnly(e.target.value).toUpperCase(); 
        setForm({ ...form, nom: v }); 
        setFormErrors(p => ({ ...p, nom: validateField('nom', v) })); 
    };
    const handlePrenomChange = e => { 
        const v = filterLettersOnly(e.target.value); 
        setForm({ ...form, prenom: v }); 
        setFormErrors(p => ({ ...p, prenom: validateField('prenom', v) })); 
    };
    const handleNomAppelChange = e => { 
        const v = filterLettersOnly(e.target.value); 
        setForm({ ...form, nomAppel: v }); 
        setFormErrors(p => ({ ...p, nomAppel: validateField('nomAppel', v) })); 
    };
    const handleEmailChange = e => { 
        const v = e.target.value.toLowerCase(); 
        setForm({ ...form, email: v }); 
        setFormErrors(p => ({ ...p, email: validateField('email', v) })); 
    };
    const handlePhoneChange = e => { 
        const v = filterNumbersOnly(e.target.value).slice(0, 10); 
        setForm({ ...form, telephone: v }); 
        setFormErrors(p => ({ ...p, telephone: validateField('telephone', v) })); 
    };
    const handleTitreChange = e => { 
        const v = e.target.value; 
        setForm({ ...form, titre: v }); 
        setFormErrors(p => ({ ...p, titre: v ? '' : 'Requis' })); 
    };

    const filterEnseignants = useCallback(() => {
        let f = [...enseignants];
        if (searchTerm) {
            f = f.filter(e =>
                e.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                e.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                e.nomAppel?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                e.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                e.titre?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        setFilteredEnseignants(f);
    }, [searchTerm, enseignants]);

    useEffect(() => { 
        loadEnseignants(); 
    }, []);
    
    useEffect(() => { 
        filterEnseignants(); 
    }, [filterEnseignants]);

    // ─── CHARGEMENT ──────────────────────────────────────────────────────────
    const loadEnseignants = async () => {
        setLoading(true);
        try {
            const res = await api.get('/Enseignant');
            if (res.data.success) { 
                setEnseignants(res.data.data || []); 
                setFilteredEnseignants(res.data.data || []); 
            } else {
                toast.error('Erreur chargement');
            }
        } catch { 
            toast.error('Erreur de connexion'); 
        } finally { 
            setLoading(false); 
        }
    };

    // ─── HANDLERS ────────────────────────────────────────────────────────────
    const validateForm = () => {
        const errors = {};
        if (!form.titre) errors.titre = 'Le titre est requis';
        ['nom','prenom','nomAppel','email'].forEach(k => {
            const e = validateField(k, form[k]);
            if (e) errors[k] = e;
        });
        // Telephone validation (optional)
        const phoneError = validateField('telephone', form.telephone);
        if (phoneError) errors.telephone = phoneError;
        
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) { 
            toast.error('Veuillez corriger les erreurs'); 
            return; 
        }
        setLoading(true);
        try {
            if (editingId) {
                await api.put(`/Enseignant/${editingId}`, form);
            } else {
                await api.post('/Enseignant', form);
            }
            toast.success(editingId ? 'Enseignant modifié' : 'Enseignant ajouté');
            setShowModal(false);
            setForm({ titre: '', nom: '', prenom: '', nomAppel: '', email: '', telephone: '' });
            setFormErrors({});
            setEditingId(null);
            loadEnseignants();
        } catch { 
            toast.error('Erreur lors de l\'opération'); 
        } finally { 
            setLoading(false); 
        }
    };

    const handleDelete = async (id, nom, prenom) => {
        if (window.confirm(`⚠️ Êtes-vous sûr de vouloir supprimer "${nom} ${prenom}" ?`)) {
            setLoading(true);
            try { 
                await api.delete(`/Enseignant/${id}`); 
                toast.success('Enseignant supprimé'); 
                loadEnseignants(); 
            } catch { 
                toast.error('Erreur suppression'); 
            } finally { 
                setLoading(false); 
            }
        }
    };

    const handleEdit = en => { 
        setForm({ 
            titre: en.titre||'', 
            nom: en.nom||'', 
            prenom: en.prenom||'', 
            nomAppel: en.nomAppel||'', 
            email: en.email||'', 
            telephone: en.telephone||'' 
        }); 
        setEditingId(en.id); 
        setShowModal(true); 
    };
    
    const openCreateModal = () => { 
        setEditingId(null); 
        setForm({ titre:'', nom:'', prenom:'', nomAppel:'', email:'', telephone:'' }); 
        setFormErrors({}); 
        setShowModal(true); 
    };

    const handleExport = () => {
        const csv = [
            ['ID','Titre','Nom','Prénom',"Nom d'appel",'Email','Téléphone'],
            ...filteredEnseignants.map(e => [
                e.id, 
                e.titre||'', 
                e.nom, 
                e.prenom, 
                e.nomAppel||'', 
                e.email, 
                e.telephone||''
            ])
        ].map(r => r.join(',')).join('\n');
        
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', `enseignants_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link); 
        link.click(); 
        document.body.removeChild(link);
        toast.success('Export terminé');
    };

    const handlePrint = () => {
        window.print();
    };

    const getTitreColor = t => titreColors[t] || C.navy;

    const getStatistiques = () => {
        const total = enseignants.length;
        const avecTelephone = enseignants.filter(e => e.telephone).length;
        const titresCount = {};
        enseignants.forEach(e => {
            if (e.titre) titresCount[e.titre] = (titresCount[e.titre] || 0) + 1;
        });
        return { total, avecTelephone, titresCount };
    };

    const stats = getStatistiques();

    // ─── RENDU ──────────────────────────────────────────────────────────────
    if (loading && enseignants.length === 0) {
        return (
            <div style={styles.container}>
                <div style={styles.loadingContainer}>
                    <FontAwesomeIcon icon={faSpinner} spin style={styles.spinner} />
                    <p style={{ color: C.muted, fontSize: '1rem' }}>Chargement des enseignants...</p>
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
                        <FontAwesomeIcon icon={faChalkboardTeacher} style={{ color: C.sky }} />
                        Gestion des enseignants
                    </h1>
                    <p style={styles.subtitle}>Gérez les enseignants, leurs titres et coordonnées</p>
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
                        <FontAwesomeIcon icon={faPlus} /> Nouvel enseignant
                    </button>
                </div>
            </div>

            {/* ─── STATS ─── */}
            <div style={styles.statsRow}>
                {[
                    { icon: faChalkboardTeacher, val: stats.total, label: 'Enseignants', color: C.navy, bg: `${C.navy}15` },
                    { icon: faUserTie, val: Object.keys(stats.titresCount).length, label: 'Types de titres', color: C.sky, bg: `${C.sky}15` },
                    { icon: faPhone, val: stats.avecTelephone, label: 'Avec téléphone', color: C.success, bg: `${C.success}15` },
                    { icon: faEye, val: filteredEnseignants.length, label: 'Affichés', color: C.warning, bg: `${C.warning}15` },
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
                            placeholder="Rechercher par nom, prénom, email, titre..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={styles.searchInput}
                        />
                        {searchTerm && (
                            <FontAwesomeIcon 
                                icon={faTimes} 
                                style={styles.clearSearch} 
                                onClick={() => setSearchTerm('')} 
                            />
                        )}
                    </div>
                    <select 
                        style={styles.filterSelect} 
                        onChange={(e) => setSearchTerm(e.target.value)}
                        value={searchTerm}
                    >
                        <option value="">Tous les titres</option>
                        {titres.map(t => (
                            <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                    </select>
                    <button 
                        style={styles.btn('white', C.navy)} 
                        onClick={() => setSearchTerm('')}
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={faTimes} /> Effacer
                    </button>
                </div>
            </div>

            {/* ─── TABLE ─── */}
            <div style={styles.tableContainer}>
                {filteredEnseignants.length === 0 ? (
                    <div style={styles.emptyState}>
                        <FontAwesomeIcon icon={faChalkboardTeacher} style={styles.emptyIcon} />
                        <h3 style={styles.emptyTitle}>Aucun enseignant trouvé</h3>
                        <p>Cliquez sur "Nouvel enseignant" pour en créer un</p>
                    </div>
                ) : (
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={{ ...styles.th, width: '50px' }}>ID</th>
                                <th style={{ ...styles.th, width: '80px' }}>Titre</th>
                                <th style={styles.th}>Enseignant</th>
                                <th style={styles.th}>Nom d'appel</th>
                                <th style={styles.th}>Email</th>
                                <th style={styles.th}>Téléphone</th>
                                <th style={{ ...styles.th, width: '160px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEnseignants.map(en => {
                                const tc = getTitreColor(en.titre);
                                return (
                                    <tr key={en.id} className="row-hover">
                                        <td style={{ ...styles.td, ...styles.idCell }}>{en.id}</td>
                                        <td style={styles.td}>
                                            <span style={styles.titreBadge(tc)}>
                                                {en.titre || '-'}
                                            </span>
                                        </td>
                                        <td style={styles.td}>
                                            <div style={styles.enseignantInfo}>
                                                <div style={styles.enseignantAvatar(tc)}>
                                                    <FontAwesomeIcon icon={faUser} />
                                                </div>
                                                <strong style={{ color: C.navy }}>{en.nom} {en.prenom}</strong>
                                            </div>
                                        </td>
                                        <td style={styles.td}>
                                            <span style={styles.nomappelBadge}>
                                                <FontAwesomeIcon icon={faAddressCard} /> {en.nomAppel || '-'}
                                            </span>
                                        </td>
                                        <td style={styles.td}>
                                            <div style={styles.emailInfo}>
                                                <FontAwesomeIcon icon={faEnvelope} /> {en.email}
                                            </div>
                                        </td>
                                        <td style={styles.td}>
                                            {en.telephone
                                                ? <div style={styles.phoneInfo}><FontAwesomeIcon icon={faPhone} /> {en.telephone}</div>
                                                : <span style={styles.noPhone}>Non renseigné</span>
                                            }
                                        </td>
                                        <td style={styles.td}>
                                            <div style={styles.actionsCell}>
                                                <button 
                                                    style={styles.actionBtn(C.navy, `${C.navy}10`)} 
                                                    onClick={() => handleEdit(en)}
                                                    className="btn-hover"
                                                    title="Modifier"
                                                >
                                                    <FontAwesomeIcon icon={faEdit} /> Modifier
                                                </button>
                                                <button 
                                                    style={styles.actionBtn(C.danger, `${C.danger}10`)} 
                                                    onClick={() => handleDelete(en.id, en.nom, en.prenom)}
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
                                <FontAwesomeIcon icon={editingId ? faEdit : faUser} />
                                {editingId ? 'Modifier l\'enseignant' : 'Ajouter un enseignant'}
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
                            {/* Titre */}
                            <div style={styles.formGroup}>
                                <label style={styles.formLabel}>
                                    <FontAwesomeIcon icon={faUserTie} style={{ marginRight: '6px', color: C.sky }} />
                                    Titre *
                                </label>
                                <div style={styles.titresGrid}>
                                    {titres.map(t => (
                                        <label 
                                            key={t.value} 
                                            style={styles.titreRadio(form.titre === t.value)}
                                            className="btn-hover"
                                        >
                                            <input 
                                                type="radio" 
                                                name="titre" 
                                                value={t.value} 
                                                checked={form.titre === t.value} 
                                                onChange={handleTitreChange} 
                                                style={{ display: 'none' }} 
                                            />
                                            <FontAwesomeIcon icon={t.icon} style={{ color: getTitreColor(t.value) }} /> 
                                            {t.label}
                                        </label>
                                    ))}
                                </div>
                                {formErrors.titre && <span style={styles.errorText}>{formErrors.titre}</span>}
                            </div>

                            <div style={styles.formRow}>
                                <div style={styles.formGroup}>
                                    <label style={styles.formLabel}>
                                        <FontAwesomeIcon icon={faUser} style={{ marginRight: '6px', color: C.sky }} />
                                        Nom *
                                    </label>
                                    <input 
                                        type="text" 
                                        value={form.nom} 
                                        onChange={handleNomChange} 
                                        placeholder="Ex: DUPONT" 
                                        style={styles.formInput} 
                                    />
                                    <small style={styles.smallText}>Lettres et espaces (majuscules)</small>
                                    {formErrors.nom && <span style={styles.errorText}>{formErrors.nom}</span>}
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.formLabel}>
                                        <FontAwesomeIcon icon={faUser} style={{ marginRight: '6px', color: C.sky }} />
                                        Prénom *
                                    </label>
                                    <input 
                                        type="text" 
                                        value={form.prenom} 
                                        onChange={handlePrenomChange} 
                                        placeholder="Ex: Jean" 
                                        style={styles.formInput} 
                                    />
                                    {formErrors.prenom && <span style={styles.errorText}>{formErrors.prenom}</span>}
                                </div>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.formLabel}>
                                    <FontAwesomeIcon icon={faAddressCard} style={{ marginRight: '6px', color: C.sky }} />
                                    Nom d'appel *
                                </label>
                                <input 
                                    type="text" 
                                    value={form.nomAppel} 
                                    onChange={handleNomAppelChange} 
                                    placeholder="Ex: Jean" 
                                    style={styles.formInput} 
                                />
                                <small style={styles.smallText}>Prénom d'appel utilisé dans les emplois du temps</small>
                                {formErrors.nomAppel && <span style={styles.errorText}>{formErrors.nomAppel}</span>}
                            </div>

                            <div style={styles.formRow}>
                                <div style={styles.formGroup}>
                                    <label style={styles.formLabel}>
                                        <FontAwesomeIcon icon={faEnvelope} style={{ marginRight: '6px', color: C.sky }} />
                                        Email *
                                    </label>
                                    <input 
                                        type="email" 
                                        value={form.email} 
                                        onChange={handleEmailChange} 
                                        placeholder="exemple@emit.edu" 
                                        style={styles.formInput} 
                                    />
                                    {formErrors.email && <span style={styles.errorText}>{formErrors.email}</span>}
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.formLabel}>
                                        <FontAwesomeIcon icon={faPhone} style={{ marginRight: '6px', color: C.sky }} />
                                        Téléphone
                                    </label>
                                    <input 
                                        type="tel" 
                                        value={form.telephone} 
                                        onChange={handlePhoneChange} 
                                        placeholder="0321234567" 
                                        maxLength="10" 
                                        style={styles.formInput} 
                                    />
                                    <small style={styles.smallText}>9 ou 10 chiffres</small>
                                    {formErrors.telephone && <span style={styles.errorText}>{formErrors.telephone}</span>}
                                </div>
                            </div>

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
        </div>
    );
};

export default GererEnseignants;