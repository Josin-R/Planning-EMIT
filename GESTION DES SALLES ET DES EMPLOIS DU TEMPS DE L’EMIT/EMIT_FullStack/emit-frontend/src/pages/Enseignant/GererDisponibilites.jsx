// pages/Enseignant/GererDisponibilites.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faTrash, faPlus, faClock, faSpinner, faCalendarWeek, 
    faCalendarAlt, faInfoCircle, faCheckCircle, faArrowRight,
    faTimes, faSave, faEye, faUsers, faFilter, faPrint, faDownload
} from '@fortawesome/free-solid-svg-icons';
import api from '../../services/api';
import authService from '../../services/authService';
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

const GererDisponibilites = () => {
    const [indispos, setIndispos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [activeTab, setActiveTab] = useState('simple');
    const [enseignantId, setEnseignantId] = useState(null);
    const [enseignantInfo, setEnseignantInfo] = useState(null);
    
    const [form, setForm] = useState({ jour: '', heureDebut: '', heureFin: '', raison: '' });
    
    const [formSemaine, setFormSemaine] = useState({
        dateDebut: '',
        dateFin: '',
        heureDebut: '08:00',
        heureFin: '17:00',
        raison: ''
    });
    
    const [formMois, setFormMois] = useState({
        mois: new Date().getMonth() + 1,
        annee: new Date().getFullYear(),
        heureDebut: '08:00',
        heureFin: '17:00',
        raison: '',
        exclureWeekend: true
    });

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
        infoBox: {
            background: '#F8FAFC',
            border: `1px solid ${C.border}`,
            borderRadius: '12px',
            padding: '14px 20px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap'
        },
        infoText: {
            color: C.muted,
            fontSize: '0.85rem',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        },
        tabsContainer: {
            display: 'flex',
            gap: '10px',
            marginBottom: '24px',
            flexWrap: 'wrap'
        },
        tabBtn: (isActive) => ({
            padding: '10px 22px',
            borderRadius: '12px',
            cursor: 'pointer',
            border: isActive ? `2px solid ${C.sky}` : `2px solid ${C.border}`,
            background: isActive ? C.navy : 'white',
            color: isActive ? 'white' : C.navy,
            fontSize: '0.85rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.3s ease'
        }),
        formCard: {
            background: 'white',
            border: `1px solid ${C.border}`,
            borderRadius: '20px',
            padding: '28px',
            marginBottom: '28px',
            boxShadow: '0 4px 20px rgba(13,27,75,0.04)'
        },
        formTitle: {
            color: C.navy,
            fontSize: '1.1rem',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: '700'
        },
        formGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '18px',
            marginBottom: '20px'
        },
        formGroup: {
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
        },
        label: {
            color: C.navy,
            fontSize: '0.78rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
        },
        input: {
            width: '100%',
            padding: '10px 14px',
            background: '#F8FAFC',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            fontSize: '0.9rem',
            boxSizing: 'border-box',
            outline: 'none',
            transition: 'all 0.25s ease'
        },
        select: {
            width: '100%',
            padding: '10px 14px',
            background: '#F8FAFC',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            fontSize: '0.9rem',
            cursor: 'pointer',
            outline: 'none',
            transition: 'all 0.25s ease'
        },
        checkboxLabel: {
            color: C.muted,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.85rem',
            cursor: 'pointer',
            paddingTop: '8px'
        },
        submitBtn: {
            width: '100%',
            padding: '12px',
            background: `linear-gradient(135deg, ${C.navy}, ${C.navyMid})`,
            color: C.sky,
            border: 'none',
            borderRadius: '12px',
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
        tableContainer: {
            background: 'white',
            borderRadius: '20px',
            border: `1px solid ${C.border}`,
            overflow: 'hidden',
            boxShadow: '0 8px 30px rgba(13,27,75,0.04)',
            marginTop: '24px'
        },
        tableHeader: {
            padding: '18px 24px',
            background: C.bgPage,
            borderBottom: `1px solid ${C.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
        },
        tableTitle: {
            color: C.navy,
            fontSize: '1rem',
            fontWeight: '700',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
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
        deleteBtn: {
            padding: '6px 12px',
            background: 'rgba(239,68,68,0.1)',
            color: C.danger,
            border: `1px solid rgba(239,68,68,0.2)`,
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.72rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            transition: 'all 0.2s ease',
            fontWeight: '600'
        },
        deletePeriodeBtn: {
            padding: '10px 20px',
            background: 'rgba(239,68,68,0.08)',
            color: C.danger,
            border: `2px solid rgba(239,68,68,0.15)`,
            borderRadius: '12px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.3s ease',
            fontSize: '0.85rem',
            fontWeight: '600',
            marginTop: '16px'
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
        pastBadge: {
            fontSize: '0.65rem',
            color: C.danger,
            background: 'rgba(239,68,68,0.1)',
            padding: '2px 10px',
            borderRadius: '12px',
            marginLeft: '8px',
            fontWeight: '600'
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
        }
    };

    const moisListe = [
        { value: 1, label: 'Janvier' }, { value: 2, label: 'Février' }, { value: 3, label: 'Mars' },
        { value: 4, label: 'Avril' }, { value: 5, label: 'Mai' }, { value: 6, label: 'Juin' },
        { value: 7, label: 'Juillet' }, { value: 8, label: 'Août' }, { value: 9, label: 'Septembre' },
        { value: 10, label: 'Octobre' }, { value: 11, label: 'Novembre' }, { value: 12, label: 'Décembre' }
    ];

    const annees = [2024, 2025, 2026, 2027, 2028];

    // ─── CHARGEMENT ──────────────────────────────────────────────────────────
    const fetchEnseignantId = useCallback(async () => {
        const role = authService.getRole();
        
        if (role !== 'enseignant') {
            toast.error('Accès non autorisé - Espace enseignant uniquement');
            return;
        }
        
        let storedId = sessionStorage.getItem('enseignantId');
        
        if (storedId && storedId !== 'null' && storedId !== 'undefined') {
            setEnseignantId(parseInt(storedId));
            return;
        }
        
        const user = authService.getUser();
        
        if (user && user.enseignantId) {
            setEnseignantId(user.enseignantId);
            sessionStorage.setItem('enseignantId', user.enseignantId.toString());
            return;
        }
        
        try {
            const response = await api.get('/Enseignant/current');
            
            if (response.data && response.data.success && response.data.data) {
                const id = response.data.data.id;
                setEnseignantId(id);
                setEnseignantInfo(response.data.data);
                sessionStorage.setItem('enseignantId', id.toString());
                return;
            }
        } catch (error) {
            console.error('Erreur appel /Enseignant/current:', error);
        }
        
        toast.error('Impossible de récupérer votre identifiant enseignant. Veuillez vous reconnecter.');
    }, []);

    const loadIndispos = useCallback(async () => {
        if (!enseignantId) return;
        
        setLoading(true);
        try {
            const response = await api.get('/Indisponibilites');
            
            if (response.data && response.data.success) {
                setIndispos(response.data.data || []);
            } else {
                setIndispos([]);
            }
        } catch (error) {
            console.error('Erreur chargement indispos:', error);
            if (error.response?.status === 401) {
                toast.error('Session expirée, veuillez vous reconnecter');
            } else {
                toast.error('Erreur lors du chargement des indisponibilités');
            }
            setIndispos([]);
        } finally {
            setLoading(false);
        }
    }, [enseignantId]);

    useEffect(() => {
        fetchEnseignantId();
    }, [fetchEnseignantId]);

    useEffect(() => {
        if (enseignantId) {
            loadIndispos();
        }
    }, [enseignantId, loadIndispos]);

    // ─── HANDLERS ────────────────────────────────────────────────────────────
    const handleSubmitSimple = async (e) => {
        e.preventDefault();
        
        if (!form.jour || !form.heureDebut || !form.heureFin) {
            toast.error('Veuillez remplir tous les champs');
            return;
        }
        
        if (form.heureDebut >= form.heureFin) {
            toast.error('L\'heure de début doit être inférieure à l\'heure de fin');
            return;
        }

        if (!enseignantId) {
            toast.error('Enseignant non identifié. Veuillez vous reconnecter.');
            return;
        }

        setSubmitting(true);
        try {
            const dataToSend = {
                enseignantId: enseignantId,
                jour: form.jour,
                heureDebut: form.heureDebut + ':00',
                heureFin: form.heureFin + ':00',
                raison: form.raison || ''
            };
            
            const response = await api.post('/Indisponibilites', dataToSend);
            
            if (response.data.success) {
                toast.success('Indisponibilité ajoutée avec succès');
                setForm({ jour: '', heureDebut: '', heureFin: '', raison: '' });
                loadIndispos();
            } else {
                toast.error(response.data.message || 'Erreur lors de l\'ajout');
            }
        } catch (error) {
            console.error('Erreur:', error);
            toast.error(error.response?.data?.message || 'Erreur lors de l\'ajout');
        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmitPeriod = async (e) => {
        e.preventDefault();
        
        if (!formSemaine.dateDebut || !formSemaine.dateFin) {
            toast.error('Veuillez sélectionner les dates');
            return;
        }
        
        if (formSemaine.dateDebut > formSemaine.dateFin) {
            toast.error('La date de début doit être antérieure à la date de fin');
            return;
        }

        if (!enseignantId) {
            toast.error('Enseignant non identifié');
            return;
        }

        setSubmitting(true);
        try {
            const dataToSend = {
                enseignantId: enseignantId,
                startDate: formSemaine.dateDebut,
                endDate: formSemaine.dateFin,
                heureDebut: formSemaine.heureDebut + ':00',
                heureFin: formSemaine.heureFin + ':00',
                raison: formSemaine.raison || 'Indisponibilité sur la période'
            };
            
            const response = await api.post('/Indisponibilites/period', dataToSend);
            
            if (response.data.success) {
                toast.success(response.data.message || 'Indisponibilités ajoutées avec succès');
                setFormSemaine({
                    dateDebut: '',
                    dateFin: '',
                    heureDebut: '08:00',
                    heureFin: '17:00',
                    raison: ''
                });
                loadIndispos();
            } else {
                toast.error(response.data.message || 'Erreur lors de l\'ajout');
            }
        } catch (error) {
            console.error('Erreur:', error);
            toast.error(error.response?.data?.message || 'Erreur lors de l\'ajout');
        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmitMonth = async (e) => {
        e.preventDefault();

        if (!enseignantId) {
            toast.error('Enseignant non identifié');
            return;
        }

        setSubmitting(true);
        try {
            const dataToSend = {
                enseignantId: enseignantId,
                mois: parseInt(formMois.mois),
                annee: parseInt(formMois.annee),
                heureDebut: formMois.heureDebut + ':00',
                heureFin: formMois.heureFin + ':00',
                raison: formMois.raison || `Indisponibilité pour le mois`,
                exclureWeekend: formMois.exclureWeekend
            };
            
            const response = await api.post('/Indisponibilites/month', dataToSend);
            
            if (response.data.success) {
                toast.success(response.data.message || 'Indisponibilités ajoutées avec succès');
                loadIndispos();
            } else {
                toast.error(response.data.message || 'Erreur lors de l\'ajout');
            }
        } catch (error) {
            console.error('Erreur:', error);
            toast.error(error.response?.data?.message || 'Erreur lors de l\'ajout');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Supprimer cette indisponibilité ?')) {
            setSubmitting(true);
            try {
                const response = await api.delete(`/Indisponibilites/${id}`);
                if (response.data.success) {
                    toast.success('Indisponibilité supprimée');
                    loadIndispos();
                } else {
                    toast.error(response.data.message || 'Erreur lors de la suppression');
                }
            } catch (error) {
                console.error('Erreur:', error);
                toast.error('Erreur lors de la suppression');
            } finally {
                setSubmitting(false);
            }
        }
    };

    const handleDeletePeriode = async () => {
        const dateDebut = prompt("Entrez la date de début (YYYY-MM-DD):");
        const dateFin = prompt("Entrez la date de fin (YYYY-MM-DD):");
        
        if (dateDebut && dateFin) {
            if (window.confirm(`Supprimer toutes les indisponibilités du ${dateDebut} au ${dateFin} ?`)) {
                if (!enseignantId) {
                    toast.error('Enseignant non identifié');
                    return;
                }
                
                setSubmitting(true);
                try {
                    const response = await api.delete(`/Indisponibilites/enseignant/${enseignantId}/period?startDate=${dateDebut}&endDate=${dateFin}`);
                    if (response.data.success) {
                        toast.success(response.data.message || 'Indisponibilités supprimées');
                        loadIndispos();
                    } else {
                        toast.error(response.data.message || 'Erreur lors de la suppression');
                    }
                } catch (error) {
                    console.error('Erreur:', error);
                    toast.error('Erreur lors de la suppression');
                } finally {
                    setSubmitting(false);
                }
            }
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleExport = () => {
        const csv = [
            ['ID', 'Date', 'Jour', 'Heure Début', 'Heure Fin', 'Raison', 'Statut'],
            ...indispos.map(i => {
                const dateObj = new Date(i.jour);
                const jourSemaine = dateObj.toLocaleDateString('fr-FR', { weekday: 'long' });
                const dateFormatee = dateObj.toLocaleDateString('fr-FR');
                const isPast = dateObj < new Date();
                return [
                    i.id,
                    dateFormatee,
                    jourSemaine,
                    i.heureDebut?.substring(0, 5) || i.heureDebut,
                    i.heureFin?.substring(0, 5) || i.heureFin,
                    i.raison || '',
                    isPast ? 'Passée' : 'À venir'
                ];
            })
        ].map(row => row.join(',')).join('\n');
        
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', `indisponibilites_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Exportation terminée');
    };

    const getStats = () => {
        const total = indispos.length;
        const aVenir = indispos.filter(i => new Date(i.jour) >= new Date()).length;
        const passees = indispos.filter(i => new Date(i.jour) < new Date()).length;
        return { total, aVenir, passees };
    };

    const stats = getStats();

    // ─── RENDU ──────────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div style={styles.container}>
                <div style={styles.loadingContainer}>
                    <FontAwesomeIcon icon={faSpinner} spin style={styles.spinner} />
                    <p style={{ color: C.muted, fontSize: '1rem' }}>Chargement de vos indisponibilités...</p>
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
                        <FontAwesomeIcon icon={faClock} style={{ color: C.sky }} />
                        Gérer mes indisponibilités
                    </h1>
                    <p style={styles.subtitle}>Gérez vos périodes d'indisponibilité pour éviter les conflits d'emploi du temps</p>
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
                </div>
            </div>

            {/* ─── INFO ─── */}
            <div style={styles.infoBox}>
                <FontAwesomeIcon icon={faInfoCircle} style={{ color: C.sky, fontSize: '1.1rem' }} />
                <span style={styles.infoText}>
                    <strong>ℹ️ Information :</strong> Lorsque vous ajoutez une indisponibilité, la scolarité en sera automatiquement notifiée.
                </span>
            </div>

            {/* ─── STATS ─── */}
            <div style={styles.statsRow}>
                {[
                    { icon: faClock, val: stats.total, label: 'Total indisponibilités', color: C.navy, bg: `${C.navy}15` },
                    { icon: faCalendarAlt, val: stats.aVenir, label: 'À venir', color: C.success, bg: `${C.success}15` },
                    { icon: faCheckCircle, val: stats.passees, label: 'Passées', color: C.muted, bg: `${C.muted}15` },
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

            {/* ─── TABS ─── */}
            <div style={styles.tabsContainer}>
                <button
                    style={styles.tabBtn(activeTab === 'simple')}
                    onClick={() => setActiveTab('simple')}
                    className="btn-hover"
                >
                    <FontAwesomeIcon icon={faClock} /> Indisponibilité simple
                </button>
                <button
                    style={styles.tabBtn(activeTab === 'semaine')}
                    onClick={() => setActiveTab('semaine')}
                    className="btn-hover"
                >
                    <FontAwesomeIcon icon={faCalendarWeek} /> Indisponibilité sur période
                </button>
                <button
                    style={styles.tabBtn(activeTab === 'mois')}
                    onClick={() => setActiveTab('mois')}
                    className="btn-hover"
                >
                    <FontAwesomeIcon icon={faCalendarAlt} /> Indisponibilité sur mois
                </button>
            </div>

            {/* ─── FORMULAIRE SIMPLE ─── */}
            {activeTab === 'simple' && (
                <div style={styles.formCard} className="card-hover">
                    <h3 style={styles.formTitle}>
                        <FontAwesomeIcon icon={faClock} style={{ color: C.sky }} />
                        Ajouter une indisponibilité simple
                    </h3>
                    <form onSubmit={handleSubmitSimple}>
                        <div style={styles.formGrid}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Date *</label>
                                <input
                                    type="date"
                                    style={styles.input}
                                    value={form.jour}
                                    onChange={e => setForm({ ...form, jour: e.target.value })}
                                    required
                                    min={new Date().toISOString().split('T')[0]}
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Heure début *</label>
                                <input
                                    type="time"
                                    style={styles.input}
                                    value={form.heureDebut}
                                    onChange={e => setForm({ ...form, heureDebut: e.target.value })}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Heure fin *</label>
                                <input
                                    type="time"
                                    style={styles.input}
                                    value={form.heureFin}
                                    onChange={e => setForm({ ...form, heureFin: e.target.value })}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Raison</label>
                                <input
                                    type="text"
                                    style={styles.input}
                                    value={form.raison}
                                    onChange={e => setForm({ ...form, raison: e.target.value })}
                                    placeholder="Ex: Congé, Réunion, Formation..."
                                />
                            </div>
                        </div>
                        <button type="submit" style={styles.submitBtn} disabled={submitting} className="btn-hover">
                            {submitting ? (
                                <><FontAwesomeIcon icon={faSpinner} spin /> Ajout en cours...</>
                            ) : (
                                <><FontAwesomeIcon icon={faPlus} /> Ajouter l'indisponibilité</>
                            )}
                        </button>
                    </form>
                </div>
            )}

            {/* ─── FORMULAIRE PÉRIODE ─── */}
            {activeTab === 'semaine' && (
                <div style={styles.formCard} className="card-hover">
                    <h3 style={styles.formTitle}>
                        <FontAwesomeIcon icon={faCalendarWeek} style={{ color: C.sky }} />
                        Indisponibilité sur une période
                    </h3>
                    <form onSubmit={handleSubmitPeriod}>
                        <div style={styles.formGrid}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Date début *</label>
                                <input
                                    type="date"
                                    style={styles.input}
                                    value={formSemaine.dateDebut}
                                    onChange={e => setFormSemaine({ ...formSemaine, dateDebut: e.target.value })}
                                    required
                                    min={new Date().toISOString().split('T')[0]}
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Date fin *</label>
                                <input
                                    type="date"
                                    style={styles.input}
                                    value={formSemaine.dateFin}
                                    onChange={e => setFormSemaine({ ...formSemaine, dateFin: e.target.value })}
                                    required
                                    min={formSemaine.dateDebut || new Date().toISOString().split('T')[0]}
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Heure début *</label>
                                <input
                                    type="time"
                                    style={styles.input}
                                    value={formSemaine.heureDebut}
                                    onChange={e => setFormSemaine({ ...formSemaine, heureDebut: e.target.value })}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Heure fin *</label>
                                <input
                                    type="time"
                                    style={styles.input}
                                    value={formSemaine.heureFin}
                                    onChange={e => setFormSemaine({ ...formSemaine, heureFin: e.target.value })}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Raison</label>
                                <input
                                    type="text"
                                    style={styles.input}
                                    value={formSemaine.raison}
                                    onChange={e => setFormSemaine({ ...formSemaine, raison: e.target.value })}
                                    placeholder="Raison de l'indisponibilité"
                                />
                            </div>
                        </div>
                        <button type="submit" style={styles.submitBtn} disabled={submitting} className="btn-hover">
                            {submitting ? (
                                <><FontAwesomeIcon icon={faSpinner} spin /> Ajout en cours...</>
                            ) : (
                                <><FontAwesomeIcon icon={faCalendarWeek} /> Ajouter pour toute la période</>
                            )}
                        </button>
                    </form>
                </div>
            )}

            {/* ─── FORMULAIRE MOIS ─── */}
            {activeTab === 'mois' && (
                <div style={styles.formCard} className="card-hover">
                    <h3 style={styles.formTitle}>
                        <FontAwesomeIcon icon={faCalendarAlt} style={{ color: C.sky }} />
                        Indisponibilité sur un mois
                    </h3>
                    <form onSubmit={handleSubmitMonth}>
                        <div style={styles.formGrid}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Mois *</label>
                                <select
                                    style={styles.select}
                                    value={formMois.mois}
                                    onChange={e => setFormMois({ ...formMois, mois: parseInt(e.target.value) })}
                                >
                                    {moisListe.map(m => (
                                        <option key={m.value} value={m.value}>{m.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Année *</label>
                                <select
                                    style={styles.select}
                                    value={formMois.annee}
                                    onChange={e => setFormMois({ ...formMois, annee: parseInt(e.target.value) })}
                                >
                                    {annees.map(a => (
                                        <option key={a} value={a}>{a}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Heure début *</label>
                                <input
                                    type="time"
                                    style={styles.input}
                                    value={formMois.heureDebut}
                                    onChange={e => setFormMois({ ...formMois, heureDebut: e.target.value })}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Heure fin *</label>
                                <input
                                    type="time"
                                    style={styles.input}
                                    value={formMois.heureFin}
                                    onChange={e => setFormMois({ ...formMois, heureFin: e.target.value })}
                                    required
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Raison</label>
                                <input
                                    type="text"
                                    style={styles.input}
                                    value={formMois.raison}
                                    onChange={e => setFormMois({ ...formMois, raison: e.target.value })}
                                    placeholder="Raison de l'indisponibilité"
                                />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={formMois.exclureWeekend}
                                        onChange={e => setFormMois({ ...formMois, exclureWeekend: e.target.checked })}
                                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                    />
                                    Exclure les week-ends (samedi/dimanche)
                                </label>
                            </div>
                        </div>
                        <div style={styles.infoBox}>
                            <FontAwesomeIcon icon={faInfoCircle} style={{ color: C.sky }} />
                            <span style={styles.infoText}>
                                <strong>ℹ️ Information :</strong> L'indisponibilité sera appliquée sur tous les jours ouvrés du mois 
                                {formMois.exclureWeekend && " (sauf week-ends)"}.
                            </span>
                        </div>
                        <button type="submit" style={styles.submitBtn} disabled={submitting} className="btn-hover">
                            {submitting ? (
                                <><FontAwesomeIcon icon={faSpinner} spin /> Ajout en cours...</>
                            ) : (
                                <><FontAwesomeIcon icon={faCalendarAlt} /> Ajouter pour tout le mois</>
                            )}
                        </button>
                    </form>
                </div>
            )}

            {/* ─── BOUTON SUPPRESSION PÉRIODE ─── */}
            <div style={{ textAlign: 'right' }}>
                <button style={styles.deletePeriodeBtn} onClick={handleDeletePeriode} disabled={submitting} className="btn-hover">
                    <FontAwesomeIcon icon={faTrash} /> Supprimer sur une période
                </button>
            </div>

            {/* ─── TABLEAU DES INDISPONIBILITÉS ─── */}
            <div style={styles.tableContainer}>
                <div style={styles.tableHeader}>
                    <h4 style={styles.tableTitle}>
                        <FontAwesomeIcon icon={faClock} style={{ color: C.sky }} />
                        Mes indisponibilités ({indispos.length})
                    </h4>
                </div>

                {indispos.length === 0 ? (
                    <div style={styles.emptyState}>
                        <FontAwesomeIcon icon={faCheckCircle} style={styles.emptyIcon} />
                        <h3 style={styles.emptyTitle}>Aucune indisponibilité enregistrée</h3>
                        <p>Utilisez le formulaire ci-dessus pour ajouter vos indisponibilités</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={styles.table}>
                            <thead>
                                <tr>
                                    <th style={styles.th}>Date</th>
                                    <th style={styles.th}>Jour</th>
                                    <th style={styles.th}>Heure début</th>
                                    <th style={styles.th}>Heure fin</th>
                                    <th style={styles.th}>Raison</th>
                                    <th style={{ ...styles.th, width: '120px' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {indispos.map((indispo) => {
                                    const dateObj = new Date(indispo.jour);
                                    const jourSemaine = dateObj.toLocaleDateString('fr-FR', { weekday: 'long' });
                                    const dateFormatee = dateObj.toLocaleDateString('fr-FR');
                                    const isPast = dateObj < new Date();
                                    return (
                                        <tr key={indispo.id} className="row-hover">
                                            <td style={styles.td}>
                                                {dateFormatee}
                                                {isPast && <span style={styles.pastBadge}>Passée</span>}
                                            </td>
                                            <td style={styles.td}>{jourSemaine}</td>
                                            <td style={styles.td}>{indispo.heureDebut?.substring(0, 5) || indispo.heureDebut}</td>
                                            <td style={styles.td}>{indispo.heureFin?.substring(0, 5) || indispo.heureFin}</td>
                                            <td style={styles.td}>{indispo.raison || '-'}</td>
                                            <td style={styles.td}>
                                                <button 
                                                    style={styles.deleteBtn} 
                                                    onClick={() => handleDelete(indispo.id)} 
                                                    disabled={submitting}
                                                    className="btn-hover"
                                                >
                                                    <FontAwesomeIcon icon={faTrash} /> Supprimer
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GererDisponibilites;