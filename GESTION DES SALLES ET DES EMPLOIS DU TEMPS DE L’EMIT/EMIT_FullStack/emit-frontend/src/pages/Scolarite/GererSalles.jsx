// pages/Scolarite/GererSalles.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faEdit, faTrash, faPlus, faTimes, faSave, faDoorOpen, 
    faSearch, faDownload, faPrint, faSpinner,
    faCheckCircle, faTimesCircle, faTools,
    faBuilding, faHome, faCalendarAlt, faClock, faUserGraduate, faExclamationCircle,
    faSync, faChalkboardTeacher, faUsers, faBook,
    faChevronDown, faChevronUp, faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import salleService from '../../services/salleService';
import toast from 'react-hot-toast';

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
    border: '#C8DFF0',
    cardBg: '#ffffff',
    muted: '#5a7a9a',
    danger: '#ef4444',
    success: '#22c55e',
    warning: '#ffc107',
    info: '#03a9f4'
};

const GererSalles = () => {
    const [salles, setSalles] = useState([]);
    const [filteredSalles, setFilteredSalles] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [showOccupationModal, setShowOccupationModal] = useState(false);
    const [selectedSalle, setSelectedSalle] = useState(null);
    const [selectedDate, setSelectedDate] = useState('2026-07-13');
    const [occupationData, setOccupationData] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatut, setSelectedStatut] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingOccupation, setLoadingOccupation] = useState(false);
    const [form, setForm] = useState({ nom: '' });
    const [editingId, setEditingId] = useState(null);
    const [expandedSalle, setExpandedSalle] = useState(null);
    const [loadingDetails, setLoadingDetails] = useState({});

    // ─── RECHERCHE DE DISPONIBILITÉ À UNE DATE/HEURE PRÉCISE ────────────────
    const [rechercheActive, setRechercheActive] = useState(false);
    const [rechercheDate, setRechercheDate] = useState(new Date().toISOString().split('T')[0]);
    const [rechercheHeure, setRechercheHeure] = useState('08:00');
    const [loadingRecherche, setLoadingRecherche] = useState(false);

    const statuts = [
        { value: 'disponible', label: 'Disponible', color: C.success, icon: faCheckCircle },
        { value: 'indisponible', label: 'Indisponible', color: C.danger, icon: faTimesCircle },
        { value: 'maintenance', label: 'Maintenance', color: C.warning, icon: faTools },
    ];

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
            padding: '12px 16px',
            textAlign: 'left',
            fontWeight: '700',
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            borderBottom: `2px solid ${C.border}`
        },
        td: {
            padding: '10px 16px',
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
            fontSize: '0.9rem',
            flexShrink: 0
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
            background: color,
            whiteSpace: 'nowrap'
        }),
        actionsCell: {
            display: 'flex',
            gap: '6px',
            flexWrap: 'wrap'
        },
        actionBtn: (color, bg = 'transparent') => ({
            padding: '6px 10px',
            background: bg,
            color: color,
            border: `1px solid ${color}25`,
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.7rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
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
        detailRow: {
            background: '#F8FAFC',
            padding: '12px 16px'
        },
        detailContainer: {
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            paddingLeft: '48px'
        },
        coursCard: {
            display: 'flex',
            alignItems: 'center',
            padding: '8px 14px',
            borderRadius: '8px',
            background: '#FFF5F5',
            border: `1px solid #FED7D7`,
            borderLeft: `4px solid ${C.danger}`,
            gap: '12px',
            flexWrap: 'wrap',
            fontSize: '0.8rem'
        },
        coursCardIndispo: {
            display: 'flex',
            alignItems: 'center',
            padding: '8px 14px',
            borderRadius: '8px',
            background: '#FFF8E7',
            border: `1px solid #FDE68A`,
            borderLeft: `4px solid ${C.warning}`,
            gap: '12px',
            flexWrap: 'wrap',
            fontSize: '0.8rem'
        },
        coursTime: {
            fontWeight: '600',
            color: C.navy,
            minWidth: '85px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
        },
        coursMatiere: {
            fontWeight: '500',
            color: C.navy
        },
        coursGroupe: {
            color: C.muted,
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
        },
        coursDate: {
            color: C.muted,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.7rem'
        },
        expandBtn: {
            background: 'none',
            border: 'none',
            color: C.muted,
            cursor: 'pointer',
            padding: '4px 8px',
            borderRadius: '6px',
            transition: 'all 0.2s ease',
            fontSize: '0.8rem'
        },
        // ─── MODAL STYLES (alignés avec GererUtilisateurs) ────────────────────
        modalOverlay: {
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(13,27,75,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999999,
            backdropFilter: 'blur(6px)',
            padding: '16px',
            overflowY: 'auto'
        },
        modalContent: {
            background: 'white',
            borderRadius: '20px',
            width: '520px',
            maxWidth: '92%',
            maxHeight: '90vh',
            overflowY: 'auto',
            border: `1.5px solid ${C.border}`,
            animation: 'fadeIn 0.25s ease',
            boxShadow: '0 20px 60px rgba(13,27,75,0.25)',
            margin: 'auto'
        },
        modalContentLarge: {
            background: 'white',
            borderRadius: '20px',
            width: '650px',
            maxWidth: '92%',
            maxHeight: '90vh',
            overflowY: 'auto',
            border: `1.5px solid ${C.border}`,
            animation: 'fadeIn 0.25s ease',
            boxShadow: '0 20px 60px rgba(13,27,75,0.25)',
            margin: 'auto'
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
        occupationList: {
            maxHeight: '400px',
            overflowY: 'auto',
            marginBottom: '12px'
        },
        occupationEmpty: {
            textAlign: 'center',
            padding: '30px 20px',
            color: C.muted,
            fontSize: '0.9rem'
        },
        coursCardModal: (estOccupe, isIndispo) => ({
            display: 'flex',
            alignItems: 'center',
            padding: '10px 14px',
            borderRadius: '10px',
            marginBottom: '8px',
            background: isIndispo ? '#FFF8E7' : (estOccupe ? '#FFF5F5' : '#F0FFF4'),
            border: isIndispo ? '1px solid #FDE68A' : (estOccupe ? '1px solid #FED7D7' : '1px solid #C6F6D5'),
            borderLeft: isIndispo ? `4px solid ${C.warning}` : (estOccupe ? `4px solid ${C.danger}` : `4px solid ${C.success}`),
            transition: 'all 0.2s ease',
            gap: '12px',
            flexWrap: 'wrap'
        }),
        coursTimeModal: {
            fontWeight: '700',
            color: C.navy,
            fontSize: '0.85rem',
            minWidth: '85px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
        },
        coursInfoModal: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '2px'
        },
        coursMatiereModal: {
            fontWeight: '600',
            color: C.navy,
            fontSize: '0.9rem'
        },
        coursDetailsModal: {
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            fontSize: '0.75rem',
            color: C.muted
        },
        coursDetailItem: {
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
        },
        coursStatusModal: (estOccupe, isIndispo) => ({
            fontSize: '0.7rem',
            fontWeight: '700',
            padding: '3px 10px',
            borderRadius: '12px',
            color: 'white',
            background: isIndispo ? C.warning : (estOccupe ? C.danger : C.success),
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            whiteSpace: 'nowrap'
        }),
        coursEmptyModal: {
            textAlign: 'center',
            padding: '30px 20px',
            color: C.muted,
            fontSize: '0.9rem'
        },
        statutInfoBar: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 16px',
            background: C.bgPage,
            borderRadius: '10px',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '8px'
        },
        statutBadgeLarge: (estOccupe) => ({
            padding: '4px 14px',
            borderRadius: '20px',
            fontSize: '0.75rem',
            fontWeight: '700',
            color: estOccupe ? C.danger : C.success,
            background: estOccupe ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)'
        }),
        footerInfo: {
            marginTop: '12px',
            padding: '8px 14px',
            background: '#f8f9fa',
            borderRadius: '8px',
            fontSize: '0.75rem',
            color: C.muted,
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '4px'
        }
    };

    // ─── CHARGEMENT ──────────────────────────────────────────────────────────
    const loadSalleDetails = useCallback(async (salleId, date) => {
        try {
            const dateObj = new Date(date);
            const res = await salleService.getDisponibiliteComplete(salleId, dateObj);
            if (res.success) {
                return res.data;
            }
            return null;
        } catch (error) {
            console.error('Erreur chargement détails:', error);
            return null;
        }
    }, []);

    const loadSalles = useCallback(async () => {
        setLoading(true);
        try {
            const res = await salleService.getAll();
            if (res.success) {
                const sallesData = res.data || [];
                setSalles(sallesData);
                setFilteredSalles(sallesData);
                
                const today = '2026-07-13';
                const sallesAvecDetails = await Promise.all(
                    sallesData.map(async (salle) => {
                        try {
                            const details = await loadSalleDetails(salle.id, today);
                            return { ...salle, details: details };
                        } catch {
                            return { ...salle, details: null };
                        }
                    })
                );
                setSalles(sallesAvecDetails);
                setFilteredSalles(sallesAvecDetails);
            } else {
                toast.error(res.message || 'Erreur chargement des salles');
            }
        } catch { 
            toast.error('Erreur de connexion au serveur'); 
        } finally { 
            setLoading(false); 
        }
    }, [loadSalleDetails]);

    const loadDisponibiliteJour = useCallback(async (salle = selectedSalle, dateStr = selectedDate) => {
        if (!salle || !dateStr) return;
        
        setLoadingOccupation(true);
        setOccupationData(null);
        
        try {
            const dateObj = new Date(dateStr);
            const res = await salleService.getDisponibiliteComplete(salle.id, dateObj);
            
            if (res.success) {
                setOccupationData(res.data);
            } else {
                toast.error(res.message || 'Erreur chargement occupation');
                setOccupationData(null);
            }
        } catch (error) {
            console.error('Erreur chargement occupation:', error);
            toast.error('Erreur de connexion');
            setOccupationData(null);
        } finally {
            setLoadingOccupation(false);
        }
    }, [selectedSalle, selectedDate]);

    useEffect(() => { 
        loadSalles(); 
    }, [loadSalles]);

    // ✅ Bloque le scroll de la page en arrière-plan pendant qu'un modal est ouvert
    useEffect(() => {
        const anyModalOpen = showModal || showOccupationModal;
        if (anyModalOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [showModal, showOccupationModal]);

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
            const data = { nom: form.nom.trim() };
            let res;
            if (editingId) {
                res = await salleService.update(editingId, data);
                if (res.success) toast.success('Salle modifiée avec succès');
            } else {
                res = await salleService.create(data);
                if (res.success) toast.success('Salle ajoutée avec succès');
            }
            if (res.success) {
                setShowModal(false);
                setForm({ nom: '' });
                setEditingId(null);
                loadSalles();
            } else {
                toast.error(res.message || 'Erreur lors de l\'opération');
            }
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
                const res = await salleService.delete(id);
                if (res.success) {
                    toast.success('Salle supprimée avec succès');
                    loadSalles();
                } else {
                    toast.error(res.message || 'Erreur lors de la suppression');
                }
            } catch { 
                toast.error('Erreur lors de la suppression'); 
            } finally { 
                setLoading(false); 
            }
        }
    };

    const handleEdit = (salle) => { 
        setForm({ nom: salle.nom || '' }); 
        setEditingId(salle.id); 
        setShowModal(true); 
    };
    
    const openCreateModal = () => { 
        setEditingId(null); 
        setForm({ nom: '' }); 
        setShowModal(true); 
    };

    const handleViewOccupation = async (salle) => {
        const dateAOuvrir = rechercheActive ? rechercheDate : new Date().toISOString().split('T')[0];
        setSelectedSalle(salle);
        setSelectedDate(dateAOuvrir);
        setOccupationData(null);
        setShowOccupationModal(true);
        loadDisponibiliteJour(salle, dateAOuvrir);
    };

    const handleDateChange = (e) => {
        const newDate = e.target.value;
        setSelectedDate(newDate);
        loadDisponibiliteJour(selectedSalle, newDate); 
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

    // ─── TOGGLE EXPAND ─────────────────────────────────────────────────────
    const toggleExpand = async (salle) => {
        if (expandedSalle === salle.id) {
            setExpandedSalle(null);
            return;
        }
        
        setExpandedSalle(salle.id);
        setLoadingDetails(prev => ({ ...prev, [salle.id]: true }));
        
        const today = selectedDate;
        const details = await loadSalleDetails(salle.id, today);
        
        setLoadingDetails(prev => ({ ...prev, [salle.id]: false }));
        
        if (details) {
            setSalles(prev => prev.map(s => 
                s.id === salle.id ? { ...s, details: details } : s
            ));
            setFilteredSalles(prev => prev.map(s => 
                s.id === salle.id ? { ...s, details: details } : s
            ));
        } else {
            setSalles(prev => prev.map(s => 
                s.id === salle.id ? { ...s, details: { creneaux: [], totalCours: 0, estOccupe: false } } : s
            ));
            setFilteredSalles(prev => prev.map(s => 
                s.id === salle.id ? { ...s, details: { creneaux: [], totalCours: 0, estOccupe: false } } : s
            ));
        }
    };

    // ─── RECHERCHE DE DISPONIBILITÉ À UNE DATE/HEURE PRÉCISE ────────────────
    const handleRechercheDisponibilite = async () => {
        if (!rechercheDate || !rechercheHeure) {
            toast.error('Veuillez choisir une date et une heure');
            return;
        }
        setLoadingRecherche(true);
        try {
            const res = await salleService.getStatutAMoment(rechercheDate, rechercheHeure);
            if (res.success) {
                setSalles(prev => prev.map(s => {
                    const trouve = res.data.find(r => r.id === s.id);
                    return trouve ? { ...s, statut: trouve.statut } : s;
                }));
                setFilteredSalles(prev => prev.map(s => {
                    const trouve = res.data.find(r => r.id === s.id);
                    return trouve ? { ...s, statut: trouve.statut } : s;
                }));
                setRechercheActive(true);
                toast.success('Disponibilité mise à jour');
            } else {
                toast.error(res.message || 'Erreur lors de la recherche');
            }
        } catch {
            toast.error('Erreur de connexion');
        } finally {
            setLoadingRecherche(false);
        }
    };

    const handleRetourMaintenant = () => {
        setRechercheActive(false);
        loadSalles();
    };

    const statsData = {
        total: salles.length,
        dispo: salles.filter(s => s.statut === 'disponible').length,
        indispo: salles.filter(s => s.statut === 'indisponible').length,
        maintenance: salles.filter(s => s.statut === 'maintenance').length,
    };

    // ─── MODAL CONTENU (injecté via createPortal) ─────────────────────────
    const salleModal = showModal ? (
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
                            placeholder="Ex: Amphi A, Salle 101..."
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
    ) : null;

    const occupationModalContent = showOccupationModal && selectedSalle ? (
        <div style={styles.modalOverlay} onClick={() => setShowOccupationModal(false)} className="no-print">
            <div style={styles.modalContentLarge} onClick={(e) => e.stopPropagation()}>
                <div style={styles.modalHeader}>
                    <h3 style={styles.modalTitle}>
                        <FontAwesomeIcon icon={faClock} style={{ marginRight: '8px' }} />
                        Occupation - {selectedSalle.nom}
                    </h3>
                    <button
                        style={styles.closeBtn}
                        onClick={() => setShowOccupationModal(false)}
                        onMouseEnter={(e) => e.currentTarget.style.color = C.danger}
                        onMouseLeave={(e) => e.currentTarget.style.color = C.border}
                    >
                        <FontAwesomeIcon icon={faTimes} />
                    </button>
                </div>

                <div style={styles.modalBody}>
                    <div style={styles.formGroup}>
                        <label style={styles.formLabel}>
                            <FontAwesomeIcon icon={faCalendarAlt} style={{ marginRight: '6px', color: C.sky }} />
                            Date
                        </label>
                        <input
                            type="date"
                            style={styles.formInput}
                            value={selectedDate}
                            onChange={handleDateChange}
                        />
                    </div>

                    {loadingOccupation ? (
                        <div style={{ textAlign: 'center', padding: '30px' }}>
                            <FontAwesomeIcon icon={faSpinner} spin style={{ color: C.sky, fontSize: '2rem' }} />
                            <p style={{ marginTop: '10px', color: C.muted }}>Chargement des données...</p>
                        </div>
                    ) : occupationData ? (
                        <>
                            <div style={styles.statutInfoBar}>
                                <div>
                                    <span style={{ fontWeight: '600', color: C.navy }}>
                                        <FontAwesomeIcon icon={faDoorOpen} style={{ color: C.sky, marginRight: '6px' }} />
                                        {selectedSalle.nom}
                                    </span>
                                </div>
                                <div>
                                    <span style={{ fontWeight: '600', color: C.navy }}>
                                        <FontAwesomeIcon icon={faCalendarAlt} style={{ color: C.sky, marginRight: '6px' }} />
                                        {occupationData.date}
                                    </span>
                                </div>
                                <div>
                                    <span style={styles.statutBadgeLarge(occupationData.estOccupe)}>
                                        <FontAwesomeIcon icon={occupationData.estOccupe ? faTimesCircle : faCheckCircle} />
                                        {' '}{occupationData.estOccupe ? 'Occupée' : 'Libre'}
                                    </span>
                                </div>
                            </div>

                            <div style={{ ...styles.occupationList, className: 'occupation-scroll' }}>
                                {occupationData.creneaux && occupationData.creneaux.length > 0 ? (
                                    occupationData.creneaux.map((creneau, idx) => {
                                        const estOccupe = creneau.estOccupe;
                                        const isIndispo = creneau.type === 'indisponible';
                                        
                                        return (
                                            <div 
                                                key={idx} 
                                                style={styles.coursCardModal(estOccupe, isIndispo)}
                                                className="cours-card"
                                            >
                                                <div style={styles.coursTimeModal}>
                                                    <FontAwesomeIcon icon={faClock} style={{ 
                                                        color: isIndispo ? C.warning : (estOccupe ? C.danger : C.sky), 
                                                        fontSize: '0.7rem' 
                                                    }} />
                                                    {creneau.heureDebut} - {creneau.heureFin}
                                                </div>

                                                {estOccupe && creneau.cours && !isIndispo ? (
                                                    <div style={styles.coursInfoModal}>
                                                        <div style={styles.coursMatiereModal}>
                                                            <FontAwesomeIcon icon={faBook} style={{ color: C.sky, marginRight: '6px', fontSize: '0.7rem' }} />
                                                            {creneau.cours.matiereNom}
                                                        </div>
                                                        <div style={styles.coursDetailsModal}>
                                                            {creneau.cours.groupeNom && creneau.cours.groupeNom !== '—' && (
                                                                <span style={styles.coursDetailItem}>
                                                                    <FontAwesomeIcon icon={faUserGraduate} style={{ color: C.muted, fontSize: '0.65rem' }} />
                                                                    {creneau.cours.groupeNom}
                                                                </span>
                                                            )}
                                                            {creneau.cours.enseignantNom && creneau.cours.enseignantNom !== '—' && (
                                                                <span style={styles.coursDetailItem}>
                                                                    <FontAwesomeIcon icon={faChalkboardTeacher} style={{ color: C.muted, fontSize: '0.65rem' }} />
                                                                    {creneau.cours.enseignantNom}
                                                                </span>
                                                            )}
                                                            {creneau.cours.typeCours && (
                                                                <span style={{
                                                                    ...styles.coursDetailItem,
                                                                    color: creneau.cours.typeCours === 'Examen' ? C.danger : C.info
                                                                }}>
                                                                    {creneau.cours.typeCours}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : estOccupe && creneau.indisponibilite && isIndispo ? (
                                                    <div style={styles.coursInfoModal}>
                                                        <div style={styles.coursMatiereModal}>
                                                            <FontAwesomeIcon icon={faTools} style={{ color: C.warning, marginRight: '6px', fontSize: '0.7rem' }} />
                                                            {creneau.indisponibilite.raison || 'Indisponibilité'}
                                                        </div>
                                                        <div style={styles.coursDetailsModal}>
                                                            {creneau.indisponibilite.enseignantNom && creneau.indisponibilite.enseignantNom !== '—' && (
                                                                <span style={styles.coursDetailItem}>
                                                                    <FontAwesomeIcon icon={faChalkboardTeacher} style={{ color: C.muted, fontSize: '0.65rem' }} />
                                                                    {creneau.indisponibilite.enseignantNom}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div style={{ flex: 1 }}>
                                                        <span style={{ color: C.success, fontWeight: '500', fontSize: '0.8rem' }}>
                                                            <FontAwesomeIcon icon={faCheckCircle} style={{ marginRight: '4px' }} />
                                                            Libre
                                                        </span>
                                                    </div>
                                                )}

                                                <span style={styles.coursStatusModal(estOccupe, isIndispo)}>
                                                    {isIndispo ? 'Indisponible' : (estOccupe ? 'Occupé' : 'Libre')}
                                                </span>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div style={styles.coursEmptyModal}>
                                        <FontAwesomeIcon icon={faCheckCircle} style={{ color: C.success, fontSize: '2rem', marginBottom: '8px', display: 'block' }} />
                                        <p style={{ fontSize: '1rem', fontWeight: '600', color: C.success }}>Salle libre toute la journée</p>
                                        <p style={{ fontSize: '0.8rem', color: C.muted }}>Aucun cours ou indisponibilité planifié pour cette date</p>
                                    </div>
                                )}
                            </div>

                            <div style={styles.footerInfo}>
                                <span>📚 {occupationData.totalCours || 0} cours</span>
                                <span>⚠️ {occupationData.totalIndisponibilites || 0} indisponibilités</span>
                                <span>📌 Statut: <strong>{selectedSalle.statut || 'disponible'}</strong></span>
                                <span>⏰ 7h - 20h</span>
                            </div>
                        </>
                    ) : (
                        <div style={styles.occupationEmpty}>
                            <FontAwesomeIcon icon={faExclamationCircle} style={{ color: C.warning, fontSize: '2rem', marginBottom: '8px', display: 'block' }} />
                            <p>Aucune donnée disponible</p>
                        </div>
                    )}

                    <div style={styles.modalActions}>
                        <button 
                            type="button" 
                            style={styles.btnCancel} 
                            onClick={() => setShowOccupationModal(false)}
                            className="btn-hover"
                        >
                            <FontAwesomeIcon icon={faTimes} /> Fermer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    ) : null;

    // ─── RENDU PRINCIPAL ──────────────────────────────────────────────────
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
                    .expand-btn:hover { background: rgba(137,196,225,0.15); color: ${C.navy}; }
                    .cours-card:hover { transform: translateX(2px); box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
                    .detail-row { animation: fadeIn 0.3s ease; }
                    input:focus, select:focus { 
                        outline: none; 
                        border-color: ${C.sky} !important; 
                        box-shadow: 0 0 0 3px rgba(137,196,225,0.2); 
                    }
                    @media print {
                        .no-print { display: none !important; }
                        body { background: white; }
                    }
                    .occupation-scroll::-webkit-scrollbar {
                        width: 4px;
                    }
                    .occupation-scroll::-webkit-scrollbar-track {
                        background: #f1f1f1;
                        border-radius: 4px;
                    }
                    .occupation-scroll::-webkit-scrollbar-thumb {
                        background: ${C.sky};
                        border-radius: 4px;
                    }
                    .occupation-scroll::-webkit-scrollbar-thumb:hover {
                        background: ${C.skyDark};
                    }
                `}
            </style>

            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>
                        <FontAwesomeIcon icon={faDoorOpen} style={{ color: C.sky }} />
                        Gestion des salles
                    </h1>
                    <p style={styles.subtitle}>Gérez les salles de cours et leurs disponibilités</p>
                </div>
                <div style={styles.headerBtns}>
                    <button style={styles.btn('white', C.navy)} onClick={handlePrint} className="btn-hover">
                        <FontAwesomeIcon icon={faPrint} /> Imprimer
                    </button>
                    <button style={styles.btn('white', C.navy)} onClick={handleExport} className="btn-hover">
                        <FontAwesomeIcon icon={faDownload} /> Exporter
                    </button>
                    <button style={styles.btn(C.navy, 'white')} onClick={openCreateModal} className="btn-hover">
                        <FontAwesomeIcon icon={faPlus} /> Nouvelle salle
                    </button>
                </div>
            </div>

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

            {/* ─── BLOC : RECHERCHE DE DISPONIBILITÉ ─── */}
            <div style={{
                background: rechercheActive ? `${C.sky}12` : 'white',
                border: `2px solid ${rechercheActive ? C.sky : C.border}`,
                borderRadius: '16px',
                padding: '16px 20px',
                marginBottom: '20px',
                boxShadow: '0 4px 12px rgba(13,27,75,0.04)',
                transition: 'all 0.3s ease'
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '12px',
                    color: C.navy,
                    fontWeight: '700',
                    fontSize: '0.95rem'
                }}>
                    <FontAwesomeIcon icon={faClock} style={{ color: C.sky }} />
                    Rechercher les salles disponibles à une date et heure précises
                </div>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.72rem', color: C.muted, fontWeight: '600' }}>DATE</label>
                        <input
                            type="date"
                            value={rechercheDate}
                            onChange={(e) => setRechercheDate(e.target.value)}
                            style={{ ...styles.formInput, width: '160px', padding: '9px 12px' }}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.72rem', color: C.muted, fontWeight: '600' }}>HEURE</label>
                        <input
                            type="time"
                            value={rechercheHeure}
                            onChange={(e) => setRechercheHeure(e.target.value)}
                            style={{ ...styles.formInput, width: '130px', padding: '9px 12px' }}
                        />
                    </div>

                    <button
                        onClick={handleRechercheDisponibilite}
                        style={{ ...styles.btn(C.navy, 'white'), marginTop: '18px' }}
                        className="btn-hover"
                        disabled={loadingRecherche}
                    >
                        {loadingRecherche ? (
                            <><FontAwesomeIcon icon={faSpinner} spin /> Recherche...</>
                        ) : (
                            <><FontAwesomeIcon icon={faSearch} /> Vérifier la disponibilité</>
                        )}
                    </button>

                    {rechercheActive && (
                        <button
                            onClick={handleRetourMaintenant}
                            style={{ ...styles.btn('white', C.navy), marginTop: '18px' }}
                            className="btn-hover"
                        >
                            <FontAwesomeIcon icon={faSync} /> Revenir à maintenant
                        </button>
                    )}
                </div>

                {rechercheActive && (
                    <div style={{
                        marginTop: '12px',
                        padding: '8px 14px',
                        background: C.sky + '20',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        color: C.navy,
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        <FontAwesomeIcon icon={faInfoCircle} />
                        Vous consultez la disponibilité du {new Date(rechercheDate).toLocaleDateString('fr-FR')} à {rechercheHeure}
                    </div>
                )}
            </div>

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
                                <th style={{ ...styles.th, width: '180px' }}>Actions</th>
                                <th style={{ ...styles.th, width: '40px' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSalles.map(salle => {
                                const statutInfo = getStatutInfo(salle.statut);
                                const isExpanded = expandedSalle === salle.id;
                                const details = salle.details;
                                const isLoadingDetails = loadingDetails[salle.id];
                                
                                const coursOccupeRaw = details?.creneaux?.filter(c => c.estOccupe && c.type === 'cours') || [];
                                const coursOccupe = Array.from(
                                    new Map(coursOccupeRaw.map(c => [c.cours?.id, c])).values()
                                );
                                const indispoOccupeRaw = details?.creneaux?.filter(c => c.estOccupe && c.type === 'indisponible') || [];
                                const indispoOccupe = Array.from(
                                    new Map(indispoOccupeRaw.map(c => [c.indisponibilite?.id, c])).values()
                                );
                                const hasCours = coursOccupe.length > 0 || indispoOccupe.length > 0;
                                
                                return (
                                    <React.Fragment key={salle.id}>
                                        <tr className="row-hover">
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
                                                        style={styles.actionBtn(C.info, `${C.info}10`)} 
                                                        onClick={() => handleViewOccupation(salle)}
                                                        className="btn-hover"
                                                        title="Voir occupation horaire"
                                                    >
                                                        <FontAwesomeIcon icon={faClock} /> Horaire
                                                    </button>
                                                    <button 
                                                        style={styles.actionBtn(C.navy, `${C.navy}10`)} 
                                                        onClick={() => handleEdit(salle)}
                                                        className="btn-hover"
                                                        title="Modifier"
                                                    >
                                                        <FontAwesomeIcon icon={faEdit} />
                                                    </button>
                                                    <button 
                                                        style={styles.actionBtn(C.danger, `${C.danger}10`)} 
                                                        onClick={() => handleDelete(salle.id, salle.nom)}
                                                        className="btn-hover"
                                                        title="Supprimer"
                                                    >
                                                        <FontAwesomeIcon icon={faTrash} />
                                                    </button>
                                                </div>
                                            </td>
                                            <td style={styles.td}>
                                                <button
                                                    style={styles.expandBtn}
                                                    className="expand-btn"
                                                    onClick={() => toggleExpand(salle)}
                                                    title={isExpanded ? "Masquer les détails" : "Voir les détails"}
                                                >
                                                    <FontAwesomeIcon icon={isExpanded ? faChevronUp : faChevronDown} />
                                                </button>
                                            </td>
                                        </tr>
                                        
                                        {isExpanded && (
                                            <tr className="detail-row">
                                                <td colSpan="5" style={styles.detailRow}>
                                                    <div style={styles.detailContainer}>
                                                        {isLoadingDetails ? (
                                                            <div style={{ textAlign: 'center', padding: '10px' }}>
                                                                <FontAwesomeIcon icon={faSpinner} spin style={{ color: C.sky }} />
                                                                <span style={{ marginLeft: '8px', color: C.muted, fontSize: '0.8rem' }}>
                                                                    Chargement des données...
                                                                </span>
                                                            </div>
                                                        ) : details && hasCours ? (
                                                            <>
                                                                {coursOccupe.map((c, idx) => (
                                                                    <div key={`cours-${idx}`} style={styles.coursCard}>
                                                                        <span style={styles.coursTime}>
                                                                            <FontAwesomeIcon icon={faClock} style={{ color: C.danger, fontSize: '0.7rem' }} />
                                                                            {c.cours?.heureDebut || c.heureDebut} - {c.cours?.heureFin || c.heureFin}
                                                                        </span>
                                                                        <span style={styles.coursMatiere}>
                                                                            <FontAwesomeIcon icon={faBook} style={{ color: C.danger, fontSize: '0.65rem', marginRight: '4px' }} />
                                                                            {c.cours?.matiereNom || '—'}
                                                                        </span>
                                                                        <span style={styles.coursGroupe}>
                                                                            <FontAwesomeIcon icon={faUsers} style={{ fontSize: '0.65rem' }} />
                                                                            {c.cours?.groupeNom || '—'}
                                                                        </span>
                                                                        <span style={styles.coursDate}>
                                                                            <FontAwesomeIcon icon={faCalendarAlt} style={{ fontSize: '0.65rem' }} />
                                                                            {c.cours?.dateDebut || details.date || '—'}
                                                                        </span>
                                                                        <span style={{ 
                                                                            fontSize: '0.65rem', 
                                                                            fontWeight: '600', 
                                                                            color: C.danger,
                                                                            background: 'rgba(239,68,68,0.1)',
                                                                            padding: '2px 8px',
                                                                            borderRadius: '10px'
                                                                        }}>
                                                                            {c.cours?.typeCours || 'Cours'}
                                                                        </span>
                                                                    </div>
                                                                ))}
                                                                
                                                                {indispoOccupe.map((c, idx) => (
                                                                    <div key={`indispo-${idx}`} style={styles.coursCardIndispo}>
                                                                        <span style={styles.coursTime}>
                                                                            <FontAwesomeIcon icon={faClock} style={{ color: C.warning, fontSize: '0.7rem' }} />
                                                                            {c.heureDebut} - {c.heureFin}
                                                                        </span>
                                                                        <span style={styles.coursMatiere}>
                                                                            <FontAwesomeIcon icon={faTools} style={{ color: C.warning, fontSize: '0.65rem', marginRight: '4px' }} />
                                                                            {c.indisponibilite?.raison || 'Indisponibilité'}
                                                                        </span>
                                                                        <span style={styles.coursGroupe}>
                                                                            <FontAwesomeIcon icon={faChalkboardTeacher} style={{ fontSize: '0.65rem' }} />
                                                                            {c.indisponibilite?.enseignantNom || '—'}
                                                                        </span>
                                                                        <span style={styles.coursDate}>
                                                                            <FontAwesomeIcon icon={faCalendarAlt} style={{ fontSize: '0.65rem' }} />
                                                                            {details.date || '—'}
                                                                        </span>
                                                                        <span style={{ 
                                                                            fontSize: '0.65rem', 
                                                                            fontWeight: '600', 
                                                                            color: C.warning,
                                                                            background: 'rgba(255,193,7,0.15)',
                                                                            padding: '2px 8px',
                                                                            borderRadius: '10px'
                                                                        }}>
                                                                            Indisponible
                                                                        </span>
                                                                    </div>
                                                                ))}
                                                            </>
                                                        ) : (
                                                            <div style={{ 
                                                                padding: '10px', 
                                                                color: C.success, 
                                                                fontSize: '0.85rem',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '8px'
                                                            }}>
                                                                <FontAwesomeIcon icon={faCheckCircle} />
                                                                Aucun cours ou indisponibilité aujourd'hui - Salle disponible
                                                            </div>
                                                        )}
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

            {/* ✅ Rendu via portail directement dans document.body */}
            {salleModal && createPortal(salleModal, document.body)}
            {occupationModalContent && createPortal(occupationModalContent, document.body)}
        </div>
    );
};

export default GererSalles;