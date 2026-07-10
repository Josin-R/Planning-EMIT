// pages/Scolarite/GererMatieres.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faEdit, faTrash, faPlus, faSearch, faTimes, faSave, 
    faBook, faFilter, faDownload, faPrint, faSpinner,
    faChalkboardTeacher, faUserPlus, faUserMinus, faArrowRight,
    faEye, faUsers, faBookOpen, faGraduationCap
} from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';
import matiereService from '../../services/matiereService';
import enseignantService from '../../services/enseignantService';
import api from '../../services/api';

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

const GererMatieres = () => {
    const [matieres, setMatieres] = useState([]);
    const [filteredMatieres, setFilteredMatieres] = useState([]);
    const [enseignants, setEnseignants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showEnseignantModal, setShowEnseignantModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [selectedMatiere, setSelectedMatiere] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [form, setForm] = useState({ nom: '' });
    const [enseignantForm, setEnseignantForm] = useState({
        matiereId: '',
        enseignantId: ''
    });
    const [enseignantsAssignes, setEnseignantsAssignes] = useState([]);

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
        enseignantsList: {
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            alignItems: 'center'
        },
        enseignantBadge: {
            background: 'rgba(34, 197, 94, 0.1)',
            color: C.success,
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.7rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            fontWeight: '600'
        },
        noEnseignant: {
            color: C.muted,
            fontSize: '0.72rem',
            fontStyle: 'italic'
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
        },
        assignSection: {
            marginTop: '20px'
        },
        assignTitle: {
            fontSize: '0.85rem',
            fontWeight: '700',
            color: C.navy,
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        },
        assignItem: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 14px',
            background: '#F8FAFC',
            borderRadius: '10px',
            marginBottom: '8px',
            border: `1px solid ${C.border}`
        },
        assignItemName: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: C.navy,
            fontWeight: '600',
            fontSize: '0.85rem'
        },
        assignBtn: {
            padding: '6px 12px',
            background: 'rgba(239,68,68,0.1)',
            color: C.danger,
            border: `1px solid rgba(239,68,68,0.2)`,
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.72rem',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            transition: 'all 0.2s ease',
            fontWeight: '600'
        },
        smallText: {
            display: 'block',
            marginTop: '4px',
            color: C.muted,
            fontSize: '0.7rem'
        }
    };

    // ─── CHARGEMENT ──────────────────────────────────────────────────────────
    const loadMatieres = useCallback(async () => {
        setLoading(true);
        try {
            const response = await matiereService.getAllWithEnseignants();
            if (response.success) {
                setMatieres(response.data || []);
                setFilteredMatieres(response.data || []);
            } else {
                toast.error('Erreur chargement des matières');
            }
        } catch (error) {
            toast.error('Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    }, []);

    const loadEnseignants = useCallback(async () => {
        try {
            const response = await enseignantService.getAll();
            if (response.success) {
                setEnseignants(response.data || []);
            }
        } catch (error) {
            console.error('Erreur chargement enseignants:', error);
        }
    }, []);

    const loadEnseignantsAssignes = useCallback(async (matiereId) => {
        try {
            const response = await matiereService.getEnseignantsByMatiere(matiereId);
            if (response.success) {
                setEnseignantsAssignes(response.data || []);
            }
        } catch (error) {
            console.error('Erreur chargement enseignants assignés:', error);
            setEnseignantsAssignes([]);
        }
    }, []);

    useEffect(() => {
        loadMatieres();
        loadEnseignants();
    }, [loadMatieres, loadEnseignants]);

    useEffect(() => {
        const filterMatieres = () => {
            let filtered = [...matieres];
            if (searchTerm) {
                filtered = filtered.filter(m => 
                    m.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    m.enseignantsNoms?.toLowerCase().includes(searchTerm.toLowerCase())
                );
            }
            setFilteredMatieres(filtered);
        };
        filterMatieres();
    }, [searchTerm, matieres]);

    // ─── HANDLERS ────────────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.nom.trim()) {
            toast.error('Le nom de la matière est requis');
            return;
        }

        setLoading(true);
        try {
            let response;
            if (editingId) {
                response = await matiereService.update(editingId, { nom: form.nom });
                if (response.success) toast.success('Matière modifiée avec succès');
            } else {
                response = await matiereService.create({ nom: form.nom });
                if (response.success) toast.success('Matière ajoutée avec succès');
            }
            
            if (response.success) {
                setShowModal(false);
                setEditingId(null);
                setForm({ nom: '' });
                loadMatieres();
            } else {
                toast.error(response.message || 'Erreur lors de l\'opération');
            }
        } catch (error) {
            toast.error('Erreur lors de l\'opération');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, nom) => {
        if (window.confirm(`⚠️ Supprimer la matière "${nom}" ?`)) {
            setLoading(true);
            try {
                const response = await matiereService.delete(id);
                if (response.success) {
                    toast.success('Matière supprimée avec succès');
                    loadMatieres();
                } else {
                    toast.error(response.message || 'Erreur lors de la suppression');
                }
            } catch (error) {
                toast.error('Erreur lors de la suppression');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleEdit = (matiere) => {
        setForm({ nom: matiere.nom || '' });
        setEditingId(matiere.id);
        setShowModal(true);
    };

    const openCreateModal = () => {
        setEditingId(null);
        setForm({ nom: '' });
        setShowModal(true);
    };

    const openAssignModal = async (matiere) => {
        setSelectedMatiere(matiere);
        setEnseignantForm({
            matiereId: matiere.id,
            enseignantId: ''
        });
        await loadEnseignantsAssignes(matiere.id);
        setShowEnseignantModal(true);
    };

    const handleAssignEnseignant = async () => {
        if (!enseignantForm.enseignantId) {
            toast.error('Veuillez sélectionner un enseignant');
            return;
        }

        try {
            const response = await api.post('/MatiereEnseignant', {
                matiereId: selectedMatiere.id,
                enseignantId: parseInt(enseignantForm.enseignantId)
            });

            if (response.data.success) {
                toast.success('Enseignant assigné avec succès');
                await loadEnseignantsAssignes(selectedMatiere.id);
                await loadMatieres();
                setEnseignantForm({
                    matiereId: selectedMatiere.id,
                    enseignantId: ''
                });
            } else {
                toast.error(response.data.message || 'Erreur lors de l\'assignation');
            }
        } catch (error) {
            toast.error('Erreur lors de l\'assignation');
        }
    };

    const handleRemoveEnseignant = async (matiereEnseignantId, enseignantNom) => {
        if (window.confirm(`Retirer ${enseignantNom} de cette matière ?`)) {
            try {
                const response = await api.delete(`/MatiereEnseignant/${matiereEnseignantId}`);
                if (response.data.success) {
                    toast.success('Enseignant retiré avec succès');
                    await loadEnseignantsAssignes(selectedMatiere.id);
                    await loadMatieres();
                } else {
                    toast.error(response.data.message || 'Erreur lors du retrait');
                }
            } catch (error) {
                toast.error('Erreur lors du retrait');
            }
        }
    };

    const handleExport = () => {
        const csv = [
            ['ID', 'Nom', 'Enseignants'],
            ...filteredMatieres.map(m => [m.id, m.nom, m.enseignantsNoms || ''])
        ].map(row => row.join(',')).join('\n');
        
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', `matieres_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Exportation terminée');
    };

    const handlePrint = () => { window.print(); };

    const stats = { 
        total: matieres.length,
        assignees: matieres.filter(m => m.enseignantsNoms).length,
        nonAssignees: matieres.filter(m => !m.enseignantsNoms).length
    };

    // ─── RENDU ──────────────────────────────────────────────────────────────
    if (loading && matieres.length === 0) {
        return (
            <div style={styles.container}>
                <div style={styles.loadingContainer}>
                    <FontAwesomeIcon icon={faSpinner} spin style={styles.spinner} />
                    <p style={{ color: C.muted, fontSize: '1rem' }}>Chargement des matières...</p>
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
                        <FontAwesomeIcon icon={faBook} style={{ color: C.sky }} />
                        Gestion des matières
                    </h1>
                    <p style={styles.subtitle}>Gérez les matières et assignez des enseignants</p>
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
                        <FontAwesomeIcon icon={faPlus} /> Nouvelle matière
                    </button>
                </div>
            </div>

            {/* ─── STATS ─── */}
            <div style={styles.statsRow}>
                {[
                    { icon: faBook, val: stats.total, label: 'Matières', color: C.navy, bg: `${C.navy}15` },
                    { icon: faChalkboardTeacher, val: stats.assignees, label: 'Avec enseignant', color: C.success, bg: `${C.success}15` },
                    { icon: faUserMinus, val: stats.nonAssignees, label: 'Sans enseignant', color: C.warning, bg: `${C.warning}15` },
                    { icon: faEye, val: filteredMatieres.length, label: 'Affichées', color: C.info, bg: `${C.info}15` },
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
                            placeholder="Rechercher une matière..."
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
                {filteredMatieres.length === 0 ? (
                    <div style={styles.emptyState}>
                        <FontAwesomeIcon icon={faBook} style={styles.emptyIcon} />
                        <h3 style={styles.emptyTitle}>Aucune matière trouvée</h3>
                        <p>Cliquez sur "Nouvelle matière" pour en créer une</p>
                    </div>
                ) : (
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={{ ...styles.th, width: '50px' }}>ID</th>
                                <th style={styles.th}>Nom de la matière</th>
                                <th style={styles.th}>Enseignants</th>
                                <th style={{ ...styles.th, width: '200px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredMatieres.map((matiere) => (
                                <tr key={matiere.id} className="row-hover">
                                    <td style={{ ...styles.td, ...styles.idCell }}>{matiere.id}</td>
                                    <td style={styles.td}>
                                        <strong style={{ color: C.navy }}>{matiere.nom}</strong>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.enseignantsList}>
                                            {matiere.enseignantsNoms ? (
                                                <span style={styles.enseignantBadge}>
                                                    <FontAwesomeIcon icon={faChalkboardTeacher} /> {matiere.enseignantsNoms}
                                                </span>
                                            ) : (
                                                <span style={styles.noEnseignant}>Aucun enseignant</span>
                                            )}
                                            <button 
                                                style={styles.actionBtn(C.info, `${C.info}10`)} 
                                                onClick={() => openAssignModal(matiere)}
                                                className="btn-hover"
                                                title="Assigner un enseignant"
                                            >
                                                <FontAwesomeIcon icon={faUserPlus} /> Assigner
                                            </button>
                                        </div>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.actionsCell}>
                                            <button 
                                                style={styles.actionBtn(C.navy, `${C.navy}10`)} 
                                                onClick={() => handleEdit(matiere)}
                                                className="btn-hover"
                                                title="Modifier"
                                            >
                                                <FontAwesomeIcon icon={faEdit} /> Modifier
                                            </button>
                                            <button 
                                                style={styles.actionBtn(C.danger, `${C.danger}10`)} 
                                                onClick={() => handleDelete(matiere.id, matiere.nom)}
                                                className="btn-hover"
                                                title="Supprimer"
                                            >
                                                <FontAwesomeIcon icon={faTrash} /> Supprimer
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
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
                                <FontAwesomeIcon icon={editingId ? faEdit : faBookOpen} />
                                {editingId ? 'Modifier la matière' : 'Ajouter une matière'}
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
                                    <FontAwesomeIcon icon={faBook} style={{ marginRight: '6px', color: C.sky }} />
                                    Nom de la matière *
                                </label>
                                <input
                                    type="text"
                                    style={styles.formInput}
                                    value={form.nom}
                                    onChange={(e) => setForm({ ...form, nom: e.target.value })}
                                    placeholder="Ex: Programmation C++"
                                    required
                                />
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

            {/* ─── MODAL ASSIGNATION ENSEIGNANT ─── */}
            {showEnseignantModal && selectedMatiere && (
                <div style={styles.modalOverlay} onClick={() => setShowEnseignantModal(false)} className="no-print">
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>
                                <FontAwesomeIcon icon={faChalkboardTeacher} />
                                Assigner un enseignant - {selectedMatiere.nom}
                            </h3>
                            <button
                                style={styles.closeBtn}
                                onClick={() => setShowEnseignantModal(false)}
                                onMouseEnter={(e) => e.currentTarget.style.color = C.danger}
                                onMouseLeave={(e) => e.currentTarget.style.color = C.border}
                            >
                                <FontAwesomeIcon icon={faTimes} />
                            </button>
                        </div>

                        <div style={styles.modalBody}>
                            <div style={styles.formGroup}>
                                <label style={styles.formLabel}>
                                    <FontAwesomeIcon icon={faChalkboardTeacher} style={{ marginRight: '6px', color: C.sky }} />
                                    Sélectionner un enseignant
                                </label>
                                <select 
                                    style={styles.formSelect} 
                                    value={enseignantForm.enseignantId} 
                                    onChange={(e) => setEnseignantForm({ ...enseignantForm, enseignantId: e.target.value })}
                                >
                                    <option value="">-- Sélectionner --</option>
                                    {enseignants.map(e => (
                                        <option key={e.id} value={e.id}>
                                            {e.titre} {e.nom} {e.prenom} ({e.nomAppel || e.prenom})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button 
                                style={styles.btnSave} 
                                onClick={handleAssignEnseignant}
                                className="btn-hover"
                            >
                                <FontAwesomeIcon icon={faUserPlus} /> Assigner
                            </button>

                            {enseignantsAssignes.length > 0 && (
                                <div style={styles.assignSection}>
                                    <h4 style={styles.assignTitle}>
                                        <FontAwesomeIcon icon={faUsers} style={{ color: C.sky }} />
                                        Enseignants assignés ({enseignantsAssignes.length})
                                    </h4>
                                    {enseignantsAssignes.map(ea => (
                                        <div key={ea.id} style={styles.assignItem}>
                                            <span style={styles.assignItemName}>
                                                <FontAwesomeIcon icon={faChalkboardTeacher} style={{ color: C.success }} />
                                                {ea.titreNomAppel || `${ea.titre} ${ea.nomAppel || ea.prenom}`}
                                            </span>
                                            <button 
                                                style={styles.assignBtn}
                                                onClick={() => handleRemoveEnseignant(ea.id, ea.titreNomAppel || `${ea.titre} ${ea.nomAppel || ea.prenom}`)}
                                                className="btn-hover"
                                            >
                                                <FontAwesomeIcon icon={faUserMinus} /> Retirer
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div style={styles.modalActions}>
                                <button 
                                    type="button" 
                                    style={styles.btnCancel} 
                                    onClick={() => setShowEnseignantModal(false)}
                                    className="btn-hover"
                                >
                                    <FontAwesomeIcon icon={faTimes} /> Fermer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GererMatieres;