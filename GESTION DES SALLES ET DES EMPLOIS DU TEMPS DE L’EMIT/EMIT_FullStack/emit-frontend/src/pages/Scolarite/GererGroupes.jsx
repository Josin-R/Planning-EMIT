// pages/Scolarite/GererGroupes.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faEdit, faTrash, faPlus, faSearch, faTimes, faSave, faUsers, 
    faGraduationCap, faBookOpen, faFilter, faDownload, faPrint, 
    faInfoCircle, faChevronDown, faChevronUp,
    faUniversity, faUserPlus, faSpinner, faEye
} from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';
import groupeService from '../../services/groupeService';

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

const GererGroupes = () => {
    const [groupes, setGroupes] = useState([]);
    const [filteredGroupes, setFilteredGroupes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [expandedRow, setExpandedRow] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedNiveau, setSelectedNiveau] = useState('');
    const [selectedFiliere, setSelectedFiliere] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [form, setForm] = useState({
        niveau: 'L1',
        parcours: '',
        significationParcours: '',
        effectif: '',
        filiere: 'Informatique'
    });

    const niveaux = [
        { value: 'L1', label: 'Licence 1 (L1)' },
        { value: 'L2', label: 'Licence 2 (L2)' },
        { value: 'L3', label: 'Licence 3 (L3)' },
        { value: 'M1', label: 'Master 1 (M1)' },
        { value: 'M2', label: 'Master 2 (M2)' }
    ];

    const parcoursSignificationReference = {
        'DA2I': 'Développement d\'Application Internet – Intranet',
        'CIGS': 'Conception, Intégration et Gestion des Systèmes d\'Information',
        'SDIA': 'Sciences de Données et Intelligence Artificielle',
        'M2I': 'Modélisation et Ingénierie Informatique',
        'SIGD': 'Système d\'Information, Géomatique et Décision',
        'IGTI': 'Ingénierie Géospatiale et Technologies de l\'Information',
        'AES': 'Administration Economique et Sociale',
        'MD': 'Management Décisionnel',
        'MEDA': 'Management d\'Entreprises et Développement des Affaires',
        'MBAG': 'MBA Général',
        'MBABA': 'MBA Business Analytics',
        'MBAFI': 'MBA Finance and Investment',
        'IC': 'Information et Communication',
        'CNMP': 'Communication Numérique et Management de Projet',
        'CM': 'Communication Multimédia',
        'Cinématographie': 'Cinématographie'
    };

    const getParcoursSignification = (parcours) => {
        return parcoursSignificationReference[parcours] || '';
    };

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
            minWidth: '160px',
            cursor: 'pointer',
            outline: 'none',
            transition: 'all 0.25s ease'
        },
        filterInput: {
            padding: '10px 14px',
            background: '#F8FAFC',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            fontSize: '0.85rem',
            minWidth: '160px',
            outline: 'none',
            transition: 'all 0.25s ease',
            boxSizing: 'border-box'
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
        filiereBadge: (color) => ({
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.7rem',
            fontWeight: '600',
            background: `${color}15`,
            color: color
        }),
        niveauBadge: (bg) => ({
            display: 'inline-block',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.7rem',
            fontWeight: '600',
            color: 'white',
            background: bg
        }),
        parcoursBadge: {
            display: 'inline-block',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.7rem',
            fontWeight: '600',
            background: 'rgba(156, 39, 176, 0.1)',
            color: '#9c27b0'
        },
        effectifBadge: {
            display: 'inline-block',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.7rem',
            fontWeight: '600',
            background: 'rgba(34, 197, 94, 0.1)',
            color: '#16a34a'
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
        toggleBtn: {
            background: 'none',
            border: 'none',
            color: C.skyDark,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '0.7rem',
            padding: '4px 8px',
            borderRadius: '6px',
            transition: 'all 0.3s ease',
            fontWeight: '600'
        },
        significationText: {
            fontSize: '0.85rem',
            color: C.navyLight,
            lineHeight: '1.4'
        },
        significationDetailRow: {
            background: C.bgPage
        },
        significationDetail: {
            padding: '16px 24px',
            borderBottom: `1px solid ${C.border}`
        },
        significationDetailContent: {
            fontSize: '0.9rem',
            color: C.navyLight,
            lineHeight: '1.6',
            padding: '12px 16px',
            background: 'white',
            borderRadius: '10px',
            border: `1px solid ${C.border}`
        },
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
        formTextarea: {
            width: '100%',
            padding: '11px 14px',
            background: '#F8FAFC',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            fontSize: '0.9rem',
            fontFamily: 'inherit',
            resize: 'vertical',
            boxSizing: 'border-box',
            outline: 'none',
            transition: 'all 0.25s ease'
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

    // ─── CHARGEMENT ──────────────────────────────────────────────────────────
    const loadGroupes = useCallback(async () => {
        setLoading(true);
        try {
            const response = await groupeService.getAll();
            if (response.success) {
                setGroupes(response.data || []);
                setFilteredGroupes(response.data || []);
            } else {
                toast.error('Erreur chargement des groupes');
            }
        } catch (error) {
            console.error('Erreur:', error);
            toast.error('Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadGroupes();
    }, [loadGroupes]);

    useEffect(() => {
        const filterGroupes = () => {
            let filtered = [...groupes];
            
            if (searchTerm) {
                filtered = filtered.filter(g =>
                    g.niveau?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    g.parcours?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    g.significationParcours?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    g.filiere?.toLowerCase().includes(searchTerm.toLowerCase())
                );
            }
            
            if (selectedNiveau) {
                filtered = filtered.filter(g => g.niveau === selectedNiveau);
            }
            
            if (selectedFiliere) {
                filtered = filtered.filter(g => 
                    g.filiere?.toLowerCase().includes(selectedFiliere.toLowerCase())
                );
            }
            
            setFilteredGroupes(filtered);
        };
        
        filterGroupes();
    }, [searchTerm, selectedNiveau, selectedFiliere, groupes]);

    // ─── HANDLERS ────────────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!form.niveau) {
            toast.error('Le niveau est requis');
            return;
        }
        
        if (!form.filiere || !form.filiere.trim()) {
            toast.error('La filière est requise');
            return;
        }
        
        if (!form.parcours || !form.parcours.trim()) {
            toast.error('Le parcours est requis');
            return;
        }
        
        if (!form.significationParcours || !form.significationParcours.trim()) {
            toast.error('La signification du parcours est requise');
            return;
        }

        setLoading(true);
        try {
            let response;
            const dataToSend = {
                niveau: form.niveau,
                filiere: form.filiere.trim(),
                parcours: form.parcours.trim().toUpperCase(),
                significationParcours: form.significationParcours.trim(),
                effectif: parseInt(form.effectif) || 0,
                nom: `${form.filiere.trim()} - ${form.parcours.trim().toUpperCase()} - ${form.niveau}`
            };

            if (editingId) {
                response = await groupeService.update(editingId, dataToSend);
                if (response.success) {
                    toast.success('Groupe modifié avec succès');
                }
            } else {
                response = await groupeService.create(dataToSend);
                if (response.success) {
                    toast.success('Groupe ajouté avec succès');
                }
            }
            
            if (response.success) {
                setShowModal(false);
                setEditingId(null);
                setForm({ niveau: 'L1', parcours: '', significationParcours: '', effectif: '', filiere: 'Informatique' });
                loadGroupes();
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

    const handleDelete = async (id, groupeInfo) => {
        if (window.confirm(`⚠️ Êtes-vous sûr de vouloir supprimer le groupe "${groupeInfo}" ?`)) {
            setLoading(true);
            try {
                const response = await groupeService.delete(id);
                if (response.success) {
                    toast.success('Groupe supprimé avec succès');
                    loadGroupes();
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

    const handleEdit = (groupe) => {
        setForm({
            niveau: groupe.niveau || 'L1',
            filiere: groupe.filiere || '',
            parcours: groupe.parcours || '',
            significationParcours: groupe.significationParcours || getParcoursSignification(groupe.parcours),
            effectif: groupe.effectif?.toString() || ''
        });
        setEditingId(groupe.id);
        setShowModal(true);
    };

    const openCreateModal = () => {
        setEditingId(null);
        setForm({ 
            niveau: 'L1', 
            filiere: '', 
            parcours: '', 
            significationParcours: '', 
            effectif: '' 
        });
        setShowModal(true);
    };

    const getNiveauBadge = (niveau) => {
        const colors = {
            L1: { bg: '#16a34a', label: 'Licence 1' },
            L2: { bg: '#0284c7', label: 'Licence 2' },
            L3: { bg: '#ea580c', label: 'Licence 3' },
            M1: { bg: '#9333ea', label: 'Master 1' },
            M2: { bg: '#dc2626', label: 'Master 2' }
        };
        return colors[niveau] || { bg: C.navy, label: niveau };
    };

    const getFiliereColor = (filiere) => {
        switch(filiere) {
            case 'Informatique': return C.navy;
            case 'Management': return '#16a34a';
            case 'Information Communication et Multimédia': return '#ea580c';
            default: return C.textMuted;
        }
    };

    const getStatistiques = () => {
        const totalEtudiants = groupes.reduce((sum, g) => sum + (g.effectif || 0), 0);
        const totalGroupes = groupes.length;
        const filiereCount = {};
        groupes.forEach(g => {
            if (g.filiere) filiereCount[g.filiere] = (filiereCount[g.filiere] || 0) + 1;
        });
        return { totalEtudiants, totalGroupes, filiereCount };
    };

    const stats = getStatistiques();

    const handleExport = () => {
        const csv = [
            ['ID', 'Niveau', 'Filière', 'Parcours', 'Signification', 'Effectif'],
            ...filteredGroupes.map(g => [
                g.id, 
                g.niveau, 
                g.filiere, 
                g.parcours, 
                g.significationParcours || getParcoursSignification(g.parcours), 
                g.effectif || 0
            ])
        ].map(row => row.join(',')).join('\n');
        
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', `groupes_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Exportation terminée');
    };

    const handlePrint = () => {
        window.print();
    };

    const getGroupeDisplayName = (groupe) => {
        const filiere = groupe.filiere || 'Informatique';
        const parcours = groupe.parcours || 'TRONC COMMUN';
        const niveau = groupe.niveau || 'L3';
        return `${filiere} - ${parcours} - ${niveau}`;
    };

    const toggleRowExpansion = (id) => {
        setExpandedRow(expandedRow === id ? null : id);
    };

    // ─── RENDU ──────────────────────────────────────────────────────────────
    if (loading && groupes.length === 0) {
        return (
            <div style={styles.container}>
                <div style={styles.loadingContainer}>
                    <FontAwesomeIcon icon={faSpinner} spin style={styles.spinner} />
                    <p style={{ color: C.muted, fontSize: '1rem' }}>Chargement des groupes...</p>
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
                    input:focus, select:focus, textarea:focus { 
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
                        Gestion des groupes
                    </h1>
                    <p style={styles.subtitle}>Gérez les niveaux, filières et parcours</p>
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
                        <FontAwesomeIcon icon={faPlus} /> Nouveau groupe
                    </button>
                </div>
            </div>

            {/* ─── STATS ─── */}
            <div style={styles.statsRow}>
                {[
                    { icon: faUsers, val: stats.totalGroupes, label: 'Groupes', color: C.navy, bg: `${C.navy}15` },
                    { icon: faGraduationCap, val: stats.totalEtudiants, label: 'Étudiants', color: C.sky, bg: `${C.sky}15` },
                    { icon: faBookOpen, val: Object.keys(stats.filiereCount).length, label: 'Filières', color: C.success, bg: `${C.success}15` },
                    { icon: faEye, val: filteredGroupes.length, label: 'Affichés', color: C.warning, bg: `${C.warning}15` },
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
                            placeholder="Rechercher par niveau, filière, parcours..."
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
                        value={selectedNiveau} 
                        onChange={(e) => setSelectedNiveau(e.target.value)}
                    >
                        <option value="">Tous les niveaux</option>
                        {niveaux.map(n => (
                            <option key={n.value} value={n.value}>{n.label}</option>
                        ))}
                    </select>
                    <input
                        type="text"
                        placeholder="Filtrer par filière..."
                        style={styles.filterInput}
                        value={selectedFiliere}
                        onChange={(e) => setSelectedFiliere(e.target.value)}
                    />
                    <button 
                        style={styles.btn('white', C.navy)} 
                        onClick={() => {
                            setSelectedNiveau('');
                            setSelectedFiliere('');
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
                {filteredGroupes.length === 0 ? (
                    <div style={styles.emptyState}>
                        <FontAwesomeIcon icon={faUsers} style={styles.emptyIcon} />
                        <h3 style={styles.emptyTitle}>Aucun groupe trouvé</h3>
                        <p>Cliquez sur "Nouveau groupe" pour en créer un</p>
                    </div>
                ) : (
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={{ ...styles.th, width: '50px' }}>ID</th>
                                <th style={styles.th}>Filière</th>
                                <th style={styles.th}>Niveau</th>
                                <th style={styles.th}>Parcours</th>
                                <th style={styles.th}>Signification</th>
                                <th style={{ ...styles.th, width: '80px' }}>Effectif</th>
                                <th style={{ ...styles.th, width: '160px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredGroupes.map((groupe) => {
                                const niveauBadge = getNiveauBadge(groupe.niveau);
                                const filiereColor = getFiliereColor(groupe.filiere);
                                const signification = groupe.significationParcours || getParcoursSignification(groupe.parcours);
                                const isExpanded = expandedRow === groupe.id;
                                const significationTruncated = signification.length > 60 
                                    ? signification.substring(0, 60) + '...' 
                                    : signification;
                                
                                return (
                                    <React.Fragment key={groupe.id}>
                                        <tr className="row-hover">
                                            <td style={{ ...styles.td, ...styles.idCell }}>{groupe.id}</td>
                                            <td style={styles.td}>
                                                <span style={styles.filiereBadge(filiereColor)}>
                                                    {groupe.filiere || '-'}
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                <span style={styles.niveauBadge(niveauBadge.bg)}>
                                                    {niveauBadge.label}
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                <span style={styles.parcoursBadge}>
                                                    {groupe.parcours || '-'}
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                <div>
                                                    <span style={styles.significationText}>{significationTruncated}</span>
                                                    {signification.length > 60 && (
                                                        <button 
                                                            style={styles.toggleBtn}
                                                            onClick={() => toggleRowExpansion(groupe.id)}
                                                            className="btn-hover"
                                                        >
                                                            <FontAwesomeIcon icon={isExpanded ? faChevronUp : faChevronDown} />
                                                            <span>{isExpanded ? 'Réduire' : 'Voir plus'}</span>
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                            <td style={styles.td}>
                                                <span style={styles.effectifBadge}>
                                                    {groupe.effectif || 0}
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                <div style={styles.actionsCell}>
                                                    <button 
                                                        style={styles.actionBtn(C.navy, `${C.navy}10`)} 
                                                        onClick={() => handleEdit(groupe)}
                                                        className="btn-hover"
                                                        title="Modifier"
                                                    >
                                                        <FontAwesomeIcon icon={faEdit} /> Modifier
                                                    </button>
                                                    <button 
                                                        style={styles.actionBtn(C.danger, `${C.danger}10`)} 
                                                        onClick={() => handleDelete(groupe.id, getGroupeDisplayName(groupe))}
                                                        className="btn-hover"
                                                        title="Supprimer"
                                                    >
                                                        <FontAwesomeIcon icon={faTrash} /> Supprimer
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                        {isExpanded && signification.length > 60 && (
                                            <tr style={styles.significationDetailRow}>
                                                <td colSpan="7">
                                                    <div style={styles.significationDetail}>
                                                        <div style={styles.significationDetailContent}>
                                                            <strong style={{ color: C.navy }}>
                                                                <FontAwesomeIcon icon={faInfoCircle} style={{ marginRight: '8px', color: C.sky }} />
                                                                Signification complète - {groupe.parcours}
                                                            </strong>
                                                            <div style={{ marginTop: '8px' }}>{signification}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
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
                                {editingId ? 'Modifier le groupe' : 'Ajouter un groupe'}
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
                                    <FontAwesomeIcon icon={faGraduationCap} style={{ marginRight: '6px', color: C.sky }} />
                                    Niveau *
                                </label>
                                <select
                                    style={styles.formSelect}
                                    value={form.niveau}
                                    onChange={(e) => setForm({ ...form, niveau: e.target.value })}
                                    required
                                >
                                    {niveaux.map(n => (
                                        <option key={n.value} value={n.value}>{n.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.formLabel}>
                                    <FontAwesomeIcon icon={faBookOpen} style={{ marginRight: '6px', color: C.sky }} />
                                    Filière *
                                </label>
                                <input
                                    type="text"
                                    style={styles.formInput}
                                    value={form.filiere}
                                    onChange={(e) => setForm({ ...form, filiere: e.target.value })}
                                    placeholder="Ex: Informatique, Management..."
                                    required
                                />
                                <small style={styles.smallText}>Nom de la filière</small>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.formLabel}>
                                    <FontAwesomeIcon icon={faInfoCircle} style={{ marginRight: '6px', color: C.sky }} />
                                    Parcours / Spécialité *
                                </label>
                                <input
                                    type="text"
                                    style={styles.formInput}
                                    value={form.parcours}
                                    onChange={(e) => setForm({ ...form, parcours: e.target.value })}
                                    placeholder="Ex: DA2I, CIGS, SDIA, AES, IC..."
                                    required
                                />
                                <small style={styles.smallText}>Code du parcours (ex: DA2I, CIGS, SDIA, AES, IC, CNMP...)</small>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.formLabel}>
                                    <FontAwesomeIcon icon={faInfoCircle} style={{ marginRight: '6px', color: C.sky }} />
                                    Signification du Parcours *
                                </label>
                                <textarea
                                    style={styles.formTextarea}
                                    value={form.significationParcours}
                                    onChange={(e) => setForm({ ...form, significationParcours: e.target.value })}
                                    placeholder="Description complète du parcours..."
                                    rows="4"
                                    required
                                />
                                <small style={styles.smallText}>Description détaillée du parcours</small>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.formLabel}>
                                    <FontAwesomeIcon icon={faUsers} style={{ marginRight: '6px', color: C.sky }} />
                                    Effectif
                                </label>
                                <input
                                    type="number"
                                    style={styles.formInput}
                                    value={form.effectif}
                                    onChange={(e) => setForm({ ...form, effectif: e.target.value })}
                                    placeholder="Nombre d'étudiants"
                                    min="0"
                                />
                                <small style={styles.smallText}>Nombre d'étudiants dans le groupe (optionnel)</small>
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

export default GererGroupes;