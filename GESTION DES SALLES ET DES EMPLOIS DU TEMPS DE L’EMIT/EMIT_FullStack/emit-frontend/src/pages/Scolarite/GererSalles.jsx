// pages/Scolarite/GererSalles.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faEdit, faTrash, faPlus, faTimes, faSave, faDoorOpen, 
    faSearch, faFilter, faDownload, faPrint, faSpinner,
    faCheckCircle, faTimesCircle, faTools, faEye,
    faBuilding, faUsers, faHome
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

const GererSalles = () => {
    const [salles, setSalles] = useState([]);
    const [filteredSalles, setFilteredSalles] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatut, setSelectedStatut] = useState('');
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ nom: '', statut: 'disponible' });
    const [editingId, setEditingId] = useState(null);

    const statuts = [
        { value: 'disponible', label: 'Disponible', color: C.success, icon: faCheckCircle },
        { value: 'indisponible', label: 'Indisponible', color: C.danger, icon: faTimesCircle },
        { value: 'maintenance', label: 'Maintenance', color: C.warning, icon: faTools },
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
            fontSize: '0.85rem',
            verticalAlign: 'middle'
        },
        idCell: {
            color: C.navy,
            fontWeight: '700',
            fontFamily: 'monospace',
            fontSize: '0.78rem'
        },
        salleInfo: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
        },
        salleIcon: {
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: `linear-gradient(135deg, ${C.navy}, ${C.navyMid})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: C.sky,
            fontSize: '0.9rem'
        },
        statutBadge: (color) => ({
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 14px',
            borderRadius: '20px',
            fontSize: '0.7rem',
            fontWeight: '600',
            color: 'white',
            background: color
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
        }
    };

    // ─── CHARGEMENT ──────────────────────────────────────────────────────────
    const loadSalles = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get('/Salle');
            if (res.data.success) {
                setSalles(res.data.data || []);
                setFilteredSalles(res.data.data || []);
            } else {
                toast.error('Erreur chargement des salles');
            }
        } catch { 
            toast.error('Erreur de connexion au serveur'); 
        } finally { 
            setLoading(false); 
        }
    }, []);

    useEffect(() => { 
        loadSalles(); 
    }, [loadSalles]);

    useEffect(() => {
        const filterSalles = () => {
            let f = [...salles];
            if (searchTerm) {
                f = f.filter(s => s.nom?.toLowerCase().includes(searchTerm.toLowerCase()));
            }
            if (selectedStatut) {
                f = f.filter(s => s.statut === selectedStatut);
            }
            setFilteredSalles(f);
        };
        filterSalles();
    }, [searchTerm, selectedStatut, salles]);

    // ─── HANDLERS ────────────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.nom.trim()) { 
            toast.error('Le nom est requis'); 
            return; 
        }
        setLoading(true);
        try {
            const data = { nom: form.nom.trim(), statut: form.statut };
            if (editingId) {
                await api.put(`/Salle/${editingId}`, data);
                toast.success('Salle modifiée avec succès');
            } else {
                await api.post('/Salle', data);
                toast.success('Salle ajoutée avec succès');
            }
            setShowModal(false);
            setForm({ nom: '', statut: 'disponible' });
            setEditingId(null);
            loadSalles();
        } catch { 
            toast.error('Erreur lors de l\'opération'); 
        } finally { 
            setLoading(false); 
        }
    };

    const handleDelete = async (id, nom) => {
        if (window.confirm(`⚠️ Êtes-vous sûr de vouloir supprimer la salle "${nom}" ?`)) {
            setLoading(true);
            try { 
                await api.delete(`/Salle/${id}`); 
                toast.success('Salle supprimée avec succès'); 
                loadSalles(); 
            } catch { 
                toast.error('Erreur lors de la suppression'); 
            } finally { 
                setLoading(false); 
            }
        }
    };

    const handleEdit = (salle) => { 
        setForm({ nom: salle.nom || '', statut: salle.statut || 'disponible' }); 
        setEditingId(salle.id); 
        setShowModal(true); 
    };
    
    const openCreateModal = () => { 
        setEditingId(null); 
        setForm({ nom: '', statut: 'disponible' }); 
        setShowModal(true); 
    };

    const handleExport = () => {
        const csv = [
            ['ID', 'Nom', 'Statut'],
            ...filteredSalles.map(s => [s.id, s.nom, s.statut || 'disponible'])
        ].map(r => r.join(',')).join('\n');
        
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', `salles_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link); 
        link.click(); 
        document.body.removeChild(link);
        toast.success('Exportation terminée');
    };

    const handlePrint = () => {
        window.print();
    };

    const getStatutInfo = (statut) => statuts.find(s => s.value === statut) || statuts[0];

    const statsData = {
        total: salles.length,
        dispo: salles.filter(s => s.statut === 'disponible').length,
        indispo: salles.filter(s => s.statut === 'indisponible').length,
        maintenance: salles.filter(s => s.statut === 'maintenance').length,
    };

    // ─── RENDU ──────────────────────────────────────────────────────────────
    if (loading && salles.length === 0) {
        return (
            <div style={styles.container}>
                <div style={styles.loadingContainer}>
                    <FontAwesomeIcon icon={faSpinner} spin style={styles.spinner} />
                    <p style={{ color: C.muted, fontSize: '1rem' }}>Chargement des salles...</p>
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
                        <FontAwesomeIcon icon={faDoorOpen} style={{ color: C.sky }} />
                        Gestion des salles
                    </h1>
                    <p style={styles.subtitle}>Gérez les salles de cours et leurs disponibilités</p>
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
                        <FontAwesomeIcon icon={faPlus} /> Nouvelle salle
                    </button>
                </div>
            </div>

            {/* ─── STATS ─── */}
            <div style={styles.statsRow}>
                {[
                    { icon: faDoorOpen, val: statsData.total, label: 'Total salles', color: C.navy, bg: `${C.navy}15` },
                    { icon: faCheckCircle, val: statsData.dispo, label: 'Disponibles', color: C.success, bg: `${C.success}15` },
                    { icon: faTimesCircle, val: statsData.indispo, label: 'Indisponibles', color: C.danger, bg: `${C.danger}15` },
                    { icon: faTools, val: statsData.maintenance, label: 'Maintenance', color: C.warning, bg: `${C.warning}15` },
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
                            placeholder="Rechercher par nom..."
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
                        value={selectedStatut} 
                        onChange={(e) => setSelectedStatut(e.target.value)}
                    >
                        <option value="">Tous les statuts</option>
                        {statuts.map(s => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                    </select>
                    <button 
                        style={styles.btn('white', C.navy)} 
                        onClick={() => {
                            setSelectedStatut('');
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
                {filteredSalles.length === 0 ? (
                    <div style={styles.emptyState}>
                        <FontAwesomeIcon icon={faDoorOpen} style={styles.emptyIcon} />
                        <h3 style={styles.emptyTitle}>Aucune salle trouvée</h3>
                        <p>Cliquez sur "Nouvelle salle" pour en créer une</p>
                    </div>
                ) : (
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={{ ...styles.th, width: '50px' }}>ID</th>
                                <th style={styles.th}>Nom de la salle</th>
                                <th style={styles.th}>Statut</th>
                                <th style={{ ...styles.th, width: '160px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSalles.map(salle => {
                                const statutInfo = getStatutInfo(salle.statut);
                                return (
                                    <tr key={salle.id} className="row-hover">
                                        <td style={{ ...styles.td, ...styles.idCell }}>{salle.id}</td>
                                        <td style={styles.td}>
                                            <div style={styles.salleInfo}>
                                                <div style={styles.salleIcon}>
                                                    <FontAwesomeIcon icon={faDoorOpen} />
                                                </div>
                                                <strong style={{ color: C.navy }}>{salle.nom}</strong>
                                            </div>
                                        </td>
                                        <td style={styles.td}>
                                            <span style={styles.statutBadge(statutInfo.color)}>
                                                <FontAwesomeIcon icon={statutInfo.icon} /> {statutInfo.label}
                                            </span>
                                        </td>
                                        <td style={styles.td}>
                                            <div style={styles.actionsCell}>
                                                <button 
                                                    style={styles.actionBtn(C.navy, `${C.navy}10`)} 
                                                    onClick={() => handleEdit(salle)}
                                                    className="btn-hover"
                                                    title="Modifier"
                                                >
                                                    <FontAwesomeIcon icon={faEdit} /> Modifier
                                                </button>
                                                <button 
                                                    style={styles.actionBtn(C.danger, `${C.danger}10`)} 
                                                    onClick={() => handleDelete(salle.id, salle.nom)}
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
                                <FontAwesomeIcon icon={editingId ? faEdit : faBuilding} />
                                {editingId ? 'Modifier la salle' : 'Ajouter une salle'}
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
                                    <FontAwesomeIcon icon={faHome} style={{ marginRight: '6px', color: C.sky }} />
                                    Nom de la salle *
                                </label>
                                <input
                                    type="text"
                                    style={styles.formInput}
                                    value={form.nom}
                                    onChange={e => setForm({ ...form, nom: e.target.value })}
                                    placeholder="Ex: Amphi A, Salle 101, Salle 102..."
                                    required
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.formLabel}>
                                    <FontAwesomeIcon icon={faTools} style={{ marginRight: '6px', color: C.sky }} />
                                    Statut
                                </label>
                                <select 
                                    style={styles.formSelect} 
                                    value={form.statut} 
                                    onChange={e => setForm({ ...form, statut: e.target.value })}
                                >
                                    {statuts.map(s => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </select>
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

export default GererSalles;