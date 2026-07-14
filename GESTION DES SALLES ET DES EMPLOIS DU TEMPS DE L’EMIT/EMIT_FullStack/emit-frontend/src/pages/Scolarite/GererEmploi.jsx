// pages/Scolarite/GererEmploi.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faTrash, faPlus, faCalendarAlt, faClock, faChalkboardTeacher,
    faDoorOpen, faUsers, faSearch, faSave, faTimes, faSpinner, faEdit,
    faTable, faList, faExclamationTriangle, faCheckCircle, faFilter,
    faEye, faEyeSlash, faBuilding, faCalendarWeek, faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import api from '../../services/api';
import emploiService from '../../services/emploiService';
import toast from 'react-hot-toast';

// ─── Utilitaires horaires ───────────────────────────────────────────────────

const parseTime = (t) => {
    if (!t) return '';
    if (typeof t === 'string') return t.substring(0, 5);
    if (typeof t === 'object' && 'hours' in t) {
        const h = String(t.hours).padStart(2, '0');
        const m = String(t.minutes).padStart(2, '0');
        return `${h}:${m}`;
    }
    return String(t).substring(0, 5);
};

const toMin = (hhmm) => {
    if (!hhmm) return 0;
    const str = parseTime(hhmm);
    const [h, m] = str.split(':').map(Number);
    return h * 60 + (m || 0);
};

const parseDate = (d) => {
    if (!d) return '';
    if (typeof d === 'string') return d.split('T')[0];
    return d;
};

// ─── Constantes ─────────────────────────────────────────────────────────────
const MOIS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

const JOURS_SEMAINE = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];

// Hauteur des lignes
const ROW_HEIGHT = 65;

// ─── Fonctions de gestion des dates ───────────────────────────────────────

const getMondayFromDate = (dateStr) => {
    if (!dateStr) {
        const today = new Date();
        dateStr = today.toISOString().split('T')[0];
    }
    
    const d = new Date(dateStr + 'T12:00:00');
    if (isNaN(d.getTime())) {
        console.error('Date invalide:', dateStr);
        return null;
    }
    
    const day = d.getDay();
    const diff = day === 0 ? 6 : day - 1;
    const monday = new Date(d);
    monday.setDate(d.getDate() - diff);
    return monday.toISOString().split('T')[0];
};

const getMondayOfWeek = (dateStr) => {
    return getMondayFromDate(dateStr);
};

const getWeekDates = (mondayStr) => {
    if (!mondayStr || mondayStr === 'Invalid Date') {
        const today = new Date();
        mondayStr = getMondayOfWeek(today.toISOString().split('T')[0]);
    }
    
    const dates = [];
    const base = new Date(mondayStr + 'T12:00:00');
    
    if (isNaN(base.getTime())) {
        const today = new Date();
        const validMonday = getMondayOfWeek(today.toISOString().split('T')[0]);
        const validBase = new Date(validMonday + 'T12:00:00');
        
        for (let i = 0; i < 5; i++) {
            const d = new Date(validBase);
            d.setDate(validBase.getDate() + i);
            dates.push(d.toISOString().split('T')[0]);
        }
        return dates;
    }
    
    for (let i = 0; i < 5; i++) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
};

const formatDayHeader = (dateStr) => {
    if (!dateStr) return '';
    try {
        const d = new Date(dateStr + 'T12:00:00');
        if (isNaN(d.getTime())) return '';
        return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }).toUpperCase();
    } catch {
        return '';
    }
};

const formatDateLong = (dateStr) => {
    if (!dateStr) return '';
    try {
        const d = new Date(dateStr + 'T12:00:00');
        if (isNaN(d.getTime())) return '';
        return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
        return '';
    }
};

const formatWeekRange = (mondayStr) => {
    if (!mondayStr) {
        const today = new Date();
        mondayStr = getMondayOfWeek(today.toISOString().split('T')[0]);
    }
    
    try {
        const dates = getWeekDates(mondayStr);
        if (!dates || dates.length === 0) return 'Semaine en cours';
        
        const s = new Date(dates[0] + 'T12:00:00');
        const e = new Date(dates[4] + 'T12:00:00');
        
        if (isNaN(s.getTime()) || isNaN(e.getTime())) return 'Semaine en cours';
        
        if (s.getMonth() === e.getMonth()) {
            return `${s.getDate()} – ${e.getDate()} ${MOIS_LONG[e.getMonth()]} ${e.getFullYear()}`;
        }
        return `${s.getDate()} ${MOIS_LONG[s.getMonth()]} – ${e.getDate()} ${MOIS_LONG[e.getMonth()]} ${e.getFullYear()}`;
    } catch (error) {
        return 'Semaine en cours';
    }
};

const SLOTS = Array.from({ length: 11 }, (_, i) => {
    const h = i + 7;
    const start = `${String(h).padStart(2, '0')}:00`;
    const end = `${String(h + 1).padStart(2, '0')}:00`;
    return { start, end, label: `${start} - ${end}` };
});

const C = {
    navy:       '#0D1B4B',
    navyDark:   '#081236',
    navyLight:  '#1A3060',
    navyMid:    '#162356',
    sky:        '#89C4E1',
    skyDark:    '#5aaacf',
    skyLight:   '#b8dff0',
    white:      '#FFFFFF',
    bgPage:     '#F0F6FC',
    textMuted:  '#7A9BBD',
    borderLight:'rgba(137,196,225,0.15)',
    danger:     '#ef4444',
    success:    '#22c55e',
    warning:    '#ffc107',
    info:       '#03a9f4',
    border:     '#C8DFF0',
    cardBg:     '#ffffff',
    muted:      '#5a7a9a'
};

const COLORS = [
    '#0D1B4B', '#1E3A8A', '#0284C7', '#0EA5E9', '#06B6D4',
    '#4F46E5', '#7C3AED', '#16A34A', '#EA580C', '#0F766E'
];

const getGroupeDisplayName = (groupe) => {
    if (!groupe) return '';
    const filiere = groupe.filiere || 'INFORMATIQUE';
    const parcours = groupe.parcours || 'TRONC COMMUN';
    const niveau = groupe.niveau || 'L3';
    return `${filiere} - ${parcours} - ${niveau}`;
};

// ─── Composant principal ────────────────────────────────────────────────────

const GererEmploi = () => {
    // ─── États ──────────────────────────────────────────────────────────────
    const [cours, setCours] = useState([]);
    const [filteredCours, setFilteredCours] = useState([]);
    const [salles, setSalles] = useState([]);
    const [matieres, setMatieres] = useState([]);
    const [groupes, setGroupes] = useState([]);
    const [enseignantsDisponibles, setEnseignantsDisponibles] = useState([]);
    const [verificationConflits, setVerificationConflits] = useState({ conflits: [], checking: false });
    const [hoveredId, setHoveredId] = useState(null);

    const [selectedGroupeId, setSelectedGroupeId] = useState('');
    const [selectedGroupe, setSelectedGroupe] = useState(null);

    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [weekStart, setWeekStart] = useState(() => {
        const today = new Date().toISOString().split('T')[0];
        return getMondayOfWeek(today);
    });

    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [isReloading, setIsReloading] = useState(false);
    const [showForm, setShowForm] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [viewMode, setViewMode] = useState('liste');
    const [weekCours, setWeekCours] = useState([]);
    const [allCours, setAllCours] = useState([]);
    const [showAll, setShowAll] = useState(true);
    const [isInitialLoad, setIsInitialLoad] = useState(true);

    const [form, setForm] = useState({
        dateDebut: new Date().toISOString().split('T')[0],
        dateFin: '',
        heureDebut: '',
        heureFin: '',
        matiereId: '',
        enseignantId: '',
        salleId: '',
        groupeId: '',
        estPrioritaire: false,
        typeIntervenant: '',
        bloquerSemaine: false
    });
    const [examensAReprogrammer, setExamensAReprogrammer] = useState([]);
    const [showCloturerModal, setShowCloturerModal] = useState(false);
    const [cloturerCoursId, setCloturerCoursId] = useState(null);
    const [cloturerDate, setCloturerDate] = useState(new Date().toISOString().split('T')[0]);

    // ─── Styles ─────────────────────────────────────────────────────────────
    const styles = {
        container: { padding: '24px', maxWidth: '1500px', margin: '0 auto', fontFamily: 'Segoe UI, sans-serif', animation: 'fadeInUp 0.6s ease both' },
        header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '20px' },
        title: { color: C.navy, fontSize: '1.5rem', margin: 0, display: 'flex', alignItems: 'center', gap: '12px', fontWeight: '600', letterSpacing: '-0.5px' },
        subtitle: { color: C.textMuted, marginTop: '5px', fontSize: '0.95rem' },
        headerBtns: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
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
        formCard: { background: 'white', border: `1px solid ${C.border}`, borderRadius: '24px', padding: '28px', marginBottom: '32px', boxShadow: '0 8px 30px rgba(13,27,75,0.05)' },
        formTitle: { color: C.navy, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '800', fontSize: '1.3rem' },
        formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '20px' },
        formGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
        label: { color: C.navy, fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.5px' },
        input: { width: '100%', padding: '11px 14px', background: '#F8FAFC', border: `2px solid ${C.border}`, borderRadius: '10px', color: C.navy, fontSize: '0.9rem', boxSizing: 'border-box', outline: 'none', transition: 'all 0.25s ease' },
        select: { width: '100%', padding: '11px 14px', background: '#F8FAFC', border: `2px solid ${C.border}`, borderRadius: '10px', color: C.navy, fontSize: '0.9rem', cursor: 'pointer', outline: 'none', transition: 'all 0.25s ease' },
        submitBtn: (hasConflits) => ({ 
            width: '100%', 
            padding: '13px', 
            background: hasConflits ? C.danger : `linear-gradient(135deg, ${C.navy} 0%, ${C.navyLight} 100%)`,
            color: 'white', 
            border: 'none', 
            borderRadius: '12px', 
            cursor: 'pointer',
            fontWeight: '700', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '8px', 
            fontSize: '0.95rem',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 12px rgba(13,27,75,0.15)',
        }),
        cancelBtn: { width: '100%', padding: '12px', background: 'white', color: C.navy, border: `2px solid ${C.border}`, borderRadius: '12px', cursor: 'pointer', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '10px', transition: 'all 0.3s ease' },
        filterBar: { display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px', padding: '16px 20px', background: 'white', border: `1px solid ${C.border}`, borderRadius: '16px', flexWrap: 'wrap' },
        filterLabel: { color: C.navy, fontWeight: '700', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' },
        filterSelect: { padding: '10px 16px', background: '#F8FAFC', border: `2px solid ${C.border}`, borderRadius: '10px', color: C.navy, fontSize: '0.85rem', minWidth: '280px', cursor: 'pointer', outline: 'none' },
        filterInfo: { color: C.textMuted, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' },
        toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' },
        dateInput: { padding: '10px 14px', background: 'white', border: `2px solid ${C.border}`, borderRadius: '10px', color: C.navy, outline: 'none' },
        searchInput: { padding: '10px 14px', background: 'white', border: `2px solid ${C.border}`, borderRadius: '10px', color: C.navy, width: '260px', outline: 'none' },
        sectionTitle: { marginBottom: '20px', color: C.navy, fontSize: '1.25rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
        emptyState: { textAlign: 'center', padding: '60px 20px', background: 'white', border: `1px solid ${C.border}`, borderRadius: '20px', boxShadow: '0 4px 20px rgba(13,27,75,0.03)' },
        emptyIcon: { fontSize: '56px', color: C.sky, opacity: 0.7, marginBottom: '20px' },
        emptyTitle: { color: C.navy, marginTop: '16px', fontWeight: '800', fontSize: '1.2rem' },
        emptyText: { color: C.textMuted },
        coursGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' },
        coursCard: { background: 'white', border: `1px solid ${C.border}`, borderRadius: '20px', overflow: 'hidden', transition: 'transform 0.3s ease, box-shadow 0.3s ease', boxShadow: '0 4px 20px rgba(13,27,75,0.03)' },
        cardHeader: (color) => ({ padding: '14px 20px', background: color || C.navy, color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '700' }),
        actionBtn: { background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', cursor: 'pointer', padding: '6px 10px', borderRadius: '8px', marginLeft: '6px', transition: 'background 0.2s' },
        cardBody: { padding: '20px' },
        coursTitle: { margin: '0 0 12px', color: C.navy, fontSize: '1.15rem', fontWeight: '800' },
        infoItem: { display: 'flex', alignItems: 'center', gap: '8px', color: C.textMuted, fontSize: '0.88rem', marginBottom: '8px' },
        infoStrong: { color: C.navyLight, marginLeft: '4px', fontWeight: '600' },
        badge: (bg) => ({ background: bg || C.navy, padding: '4px 12px', borderRadius: '20px', fontSize: '0.72rem', color: 'white', marginLeft: '8px', fontWeight: '700' }),
        selectedInfo: { marginTop: '5px', color: C.success, fontSize: '0.78rem', fontWeight: '600' },
        weekNav: { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' },
        weekNavBtn: { background: 'white', color: C.navy, border: `2px solid ${C.border}`, padding: '8px 16px', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', fontSize: '0.88rem', transition: 'all 0.3s ease' },
        weekLabel: { color: C.navy, fontWeight: '800', fontSize: '1.1rem' },
        gridWrapper: { overflowX: 'auto', background: 'white', borderRadius: '20px', border: `1px solid ${C.border}`, boxShadow: '0 8px 30px rgba(13,27,75,0.04)', padding: '20px' },
        table: { width: '100%', borderCollapse: 'collapse', minWidth: '750px' },
        thHeure: { background: '#F8FAFC', color: C.textMuted, padding: '14px 12px', fontSize: '0.85rem', textAlign: 'center', border: `1px solid ${C.border}`, width: '90px', fontWeight: '700', height: `${ROW_HEIGHT}px` },
        thJour: (isToday) => ({ 
            background: isToday ? C.navy : '#F8FAFC', 
            color: isToday ? 'white' : C.navy, 
            padding: '14px 12px', 
            textAlign: 'center', 
            border: `1px solid ${C.border}`, 
            fontWeight: '800', 
            fontSize: '0.9rem', 
            minWidth: '150px',
            height: `${ROW_HEIGHT}px`,
            boxShadow: isToday ? '0 4px 12px rgba(13,27,75,0.15)' : 'none' 
        }),
        tdHeure: { 
            background: '#F8FAFC', 
            color: C.navyLight, 
            fontSize: '0.85rem', 
            textAlign: 'center', 
            border: `1px solid ${C.border}`, 
            padding: '10px 8px', 
            verticalAlign: 'middle', 
            position: 'sticky', 
            left: 0, 
            zIndex: 1, 
            minWidth: '120px',
            height: `${ROW_HEIGHT}px`,
            fontWeight: '700',
            letterSpacing: '0.3px'
        },
        tdCell: { 
            border: `1px solid ${C.border}`, 
            verticalAlign: 'middle',
            padding: '5px', 
            position: 'relative', 
            background: 'white',
            height: `${ROW_HEIGHT}px`,
            minHeight: `${ROW_HEIGHT}px`
        },
        coursBlock: (color, rowSpan) => ({ 
            background: color, 
            borderRadius: '10px', 
            padding: rowSpan === 1 ? '6px 8px' : '8px 10px', 
            color: 'white', 
            fontSize: '0.85rem', 
            lineHeight: '1.5', 
            height: rowSpan > 1 ? `${rowSpan * ROW_HEIGHT - 10}px` : 'auto', 
            minHeight: rowSpan > 1 ? `${rowSpan * ROW_HEIGHT - 10}px` : `${ROW_HEIGHT - 10}px`,
            overflow: 'hidden', 
            boxShadow: '0 4px 14px rgba(0,0,0,0.12)', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            gap: '3px', 
            borderLeft: '4px solid rgba(0,0,0,0.2)', 
            transition: 'transform 0.2s',
            width: '100%',
            boxSizing: 'border-box'
        }),
        coursMatiere: { 
            fontWeight: '800', 
            fontSize: '0.9rem', 
            marginBottom: '2px',
            lineHeight: '1.3',
            textAlign: 'center',
            wordBreak: 'break-word'
        },
        coursEnseignant: { 
            opacity: 0.9, 
            fontSize: '0.75rem', 
            fontWeight: '500',
            lineHeight: '1.2',
            textAlign: 'center'
        },
        coursSalle: { 
            opacity: 0.85, 
            fontSize: '0.75rem', 
            fontWeight: '500', 
            marginTop: '2px',
            lineHeight: '1.2',
            textAlign: 'center'
        },
        coursActions: { display: 'flex', gap: '4px', marginTop: '3px', justifyContent: 'center' },
        conflitWarning: { background: 'rgba(239, 68, 68, 0.08)', border: `2px solid ${C.danger}`, borderRadius: '14px', padding: '16px', marginBottom: '24px' },
        conflitTitle: { color: C.danger, fontWeight: '700', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.95rem' },
        conflitList: { margin: '0', paddingLeft: '20px', color: C.danger, fontSize: '0.88rem' },
        conflitItem: { marginBottom: '4px' },
        verificationIndicator: { fontSize: '0.78rem', color: C.textMuted, marginTop: '5px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '600' },
        modalOverlay: {
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(13,27,75,0.55)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(6px)'
        },
        modalContent: {
            background: C.cardBg || 'white', borderRadius: '20px', width: '500px',
            maxWidth: '92%', maxHeight: '90vh', overflowY: 'auto',
            border: `1.5px solid ${C.border}`, animation: 'fadeIn 0.3s ease',
            boxShadow: '0 20px 60px rgba(13,27,75,0.2)'
        },
        modalHeader: {
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '18px 24px', borderBottom: `1px solid ${C.border}`,
            background: `linear-gradient(135deg, ${C.navy}, ${C.navyMid})`,
            borderRadius: '20px 20px 0 0'
        },
        modalH2: { color: C.sky, fontSize: '1.15rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700 },
        closeBtn: { background: 'none', border: 'none', color: C.border, cursor: 'pointer', fontSize: '1.1rem', transition: 'color 0.2s' },
        formBody: { padding: '24px' },
        infoBox: { background: C.bgPage, padding: '14px', borderRadius: '10px', marginBottom: '20px', border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: '8px' },
        modalButtons: { display: 'flex', gap: '12px', marginTop: '20px', paddingTop: '15px', borderTop: `1px solid ${C.border}` },
        btnSave: {
            flex: 1, padding: '10px 14px', border: 'none', borderRadius: '10px',
            cursor: 'pointer', fontSize: '0.85rem', display: 'flex',
            alignItems: 'center', justifyContent: 'center', gap: '8px',
            fontWeight: 700, transition: 'all 0.25s',
            background: `linear-gradient(135deg, ${C.navy}, ${C.navyMid})`, color: C.sky
        },
        btnCancel: {
            flex: 1, padding: '10px 14px', border: `1.5px solid ${C.border}`,
            borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            transition: 'all 0.25s', background: 'transparent', color: C.muted
        }
    };

    // ─── Fonctions de chargement ──────────────────────────────────────────

   const loadGroupes = async () => {
    try {
        console.log('=== CHARGEMENT DES GROUPES ===');
        const res = await api.get('/Groupe');
        console.log('Réponse API Groupes:', res.data);
        
        if (res.data && res.data.success) {
            const groupesData = res.data.data || [];
            setGroupes(groupesData);
            console.log(`✅ ${groupesData.length} groupes chargés`);
            
            // NE PLUS SÉLECTIONNER AUTOMATIQUEMENT LE PREMIER GROUPE
            // Laisser le filtre vide par défaut
        } else {
            console.error('Erreur: Réponse API invalide', res.data);
            setGroupes([]);
            toast.error('Aucun groupe chargé');
        }
    } catch (e) { 
        console.error('Erreur chargement groupes:', e);
        toast.error('Erreur lors du chargement des groupes');
        setGroupes([]);
    }
};

    const loadSalles = async () => {
        try {
            const res = await api.get('/Salle');
            if (res.data.success) setSalles(res.data.data || []);
        } catch (e) { console.error(e); }
    };

    const loadMatieresAndGroupes = async () => {
        try {
            console.log('=== CHARGEMENT DES MATIÈRES ET GROUPES ===');
            const [mr, gr] = await Promise.all([
                api.get('/Matiere'),
                api.get('/Groupe')
            ]);
            
            if (mr.data && mr.data.success) {
                setMatieres(mr.data.data || []);
                console.log(`✅ ${mr.data.data.length} matières chargées`);
            }
            
            if (gr.data && gr.data.success) {
                const groupesData = gr.data.data || [];
                setGroupes(groupesData);
                console.log(`✅ ${groupesData.length} groupes chargés`);
                
                if (groupesData.length > 0 && !selectedGroupeId) {
                    const premierGroupe = groupesData[0];
                    setSelectedGroupeId(String(premierGroupe.id));
                    setSelectedGroupe(premierGroupe);
                    console.log(`✅ Groupe sélectionné par défaut: ${getGroupeDisplayName(premierGroupe)}`);
                }
            }
        } catch (e) { 
            console.error('Erreur chargement:', e);
            toast.error('Erreur lors du chargement des données');
        }
    };

    const loadEnseignantsByMatiere = async (matiereId) => {
        if (!matiereId) { setEnseignantsDisponibles([]); return; }
        try {
            const res = await api.get(`/Matiere/${matiereId}/enseignants`);
            if (res.data && res.data.success) setEnseignantsDisponibles(res.data.data || []);
            else setEnseignantsDisponibles([]);
        } catch (e) { console.error(e); }
    };

    // ─── Examens à reprogrammer (conflits avec cours prioritaires) ────────

    const loadExamensAReprogrammer = async () => {
        try {
            const res = await emploiService.getExamensAReprogrammer();
            if (res.success) setExamensAReprogrammer(res.data || []);
        } catch (err) {
            console.error('Erreur chargement examens à reprogrammer:', err);
        }
    };

    const handleTraiterExamen = async (id) => {
        try {
            const res = await emploiService.traiterExamenAReprogrammer(id);
            if (res.success) {
                toast.success('Examen marqué comme traité');
                setExamensAReprogrammer(prev => prev.filter(e => e.id !== id));
            } else {
                toast.error(res.message || 'Erreur');
            }
        } catch {
            toast.error('Erreur lors du traitement');
        }
    };

    // ─── Chargement des cours ─────────────────────────────────────────────

    const loadAllCours = async () => {
        setLoading(true);
        try {
            console.log('=== CHARGEMENT DE TOUS LES COURS ===');
            const result = await emploiService.getAll();
            
            if (result.success && result.data) {
                const coursData = result.data.filter(c => c.typeCours !== 'Examen');
                
                const data = coursData.map(c => ({
                    ...c,
                    heureDebut: parseTime(c.heureDebut),
                    heureFin: parseTime(c.heureFin),
                    jour: parseDate(c.jour)
                }));
                setAllCours(data);
                
                if (selectedGroupeId) {
                    const filteredData = data.filter(c => c.groupeId === parseInt(selectedGroupeId));
                    setCours(filteredData);
                    setFilteredCours(filteredData);
                    console.log(`✅ ${filteredData.length} cours pour le groupe ${selectedGroupeId}`);
                } else {
                    setCours(data);
                    setFilteredCours(data);
                    console.log(`✅ ${data.length} cours chargés`);
                }
            } else {
                const today = new Date();
                const startDate = new Date(today);
                startDate.setFullYear(today.getFullYear() - 2);
                const endDate = new Date(today);
                endDate.setFullYear(today.getFullYear() + 2);
                
                const startStr = startDate.toISOString().split('T')[0];
                const endStr = endDate.toISOString().split('T')[0];
                
                const rangeResult = await emploiService.getByDateRange(startStr, endStr);
                if (rangeResult.success) {
                    const coursData = rangeResult.data.filter(c => c.typeCours !== 'Examen');
                    
                    const data = coursData.map(c => ({
                        ...c,
                        heureDebut: parseTime(c.heureDebut),
                        heureFin: parseTime(c.heureFin),
                        jour: parseDate(c.jour)
                    }));
                    setAllCours(data);
                    
                    if (selectedGroupeId) {
                        const filteredData = data.filter(c => c.groupeId === parseInt(selectedGroupeId));
                        setCours(filteredData);
                        setFilteredCours(filteredData);
                    } else {
                        setCours(data);
                        setFilteredCours(data);
                    }
                } else {
                    setAllCours([]);
                    setCours([]);
                    setFilteredCours([]);
                    toast.error('Aucun cours chargé');
                }
            }
        } catch (error) {
            console.error('Erreur chargement tous les cours:', error);
            toast.error('Erreur lors du chargement des cours');
            setAllCours([]);
            setCours([]);
            setFilteredCours([]);
        } finally {
            setLoading(false);
        }
    };

    const loadCoursByGroupe = async (groupeId) => {
        setLoading(true);
        try {
            console.log(`=== CHARGEMENT DES COURS POUR LE GROUPE ${groupeId} ===`);
            const result = await emploiService.getAll();
            
            if (result.success && result.data) {
                const coursData = result.data.filter(c => c.typeCours !== 'Examen');
                
                const allData = coursData.map(c => ({
                    ...c,
                    heureDebut: parseTime(c.heureDebut),
                    heureFin: parseTime(c.heureFin),
                    jour: parseDate(c.jour)
                }));
                
                const filteredData = allData.filter(c => c.groupeId === groupeId);
                setAllCours(allData);
                setCours(filteredData);
                setFilteredCours(filteredData);
                
                console.log(`✅ ${filteredData.length} cours trouvés pour le groupe ${groupeId}`);
                toast.success(`${filteredData.length} cours chargés pour ce groupe`);
            } else {
                toast.error('Erreur lors du chargement des cours');
            }
        } catch (error) {
            console.error('Erreur chargement cours par groupe:', error);
            toast.error('Erreur lors du chargement des cours');
        } finally {
            setLoading(false);
        }
    };

    const loadWeek = async () => {
        if (!weekStart) {
            console.warn('⚠️ weekStart est undefined');
            return;
        }
        
        setLoading(true);
        const allWeekDates = getWeekDates(weekStart);
        const startDate = allWeekDates[0];
        const endDate = allWeekDates[4];
        
        if (!startDate || !endDate) {
            console.warn('⚠️ Dates de semaine invalides:', { startDate, endDate });
            setLoading(false);
            return;
        }
        
        try {
            console.log('=== CHARGEMENT DE LA SEMAINE ===');
            console.log('Date de début:', startDate);
            console.log('Date de fin:', endDate);
            console.log('Groupe sélectionné:', selectedGroupeId);
            
            const result = await emploiService.getAll();
            
            if (result.success && result.data) {
                const coursData = result.data.filter(c => c.typeCours !== 'Examen');
                
                console.log('Total cours chargés:', coursData.length);
                
                let filteredData = coursData;
                if (selectedGroupeId) {
                    filteredData = coursData.filter(c => c.groupeId === parseInt(selectedGroupeId));
                    console.log('Cours après filtre groupe:', filteredData.length);
                }
                
                const mappedData = filteredData.map(c => {
                    const idx = (c.jourDeLaSemaine || 1) - 1;
                    const jourDate = allWeekDates[idx] || startDate;
                    
                    return {
                        ...c,
                        jour: jourDate,
                        heureDebut: parseTime(c.heureDebut),
                        heureFin: parseTime(c.heureFin),
                        dateDebut: c.dateDebut ? parseDate(c.dateDebut) : null,
                        dateFin: c.dateFin ? parseDate(c.dateFin) : null
                    };
                });
                
                const activeCours = mappedData.filter(c => {
                    if (!c.dateDebut) return false;
                    if (c.dateDebut > endDate) return false;
                    if (c.dateFin && c.dateFin < startDate) return false;
                    return true;
                });
                
                console.log('Cours actifs pour la semaine:', activeCours.length);
                
                setWeekCours(activeCours);
            } else {
                console.error('Erreur chargement des cours');
                setWeekCours([]);
            }
        } catch (e) {
            console.error('Erreur loadWeek:', e);
            toast.error('Erreur chargement de la semaine');
            setWeekCours([]);
        } finally { 
            setLoading(false); 
        }
    };

    // ─── Fonctions de filtrage ─────────────────────────────────────────────

    const applyFilters = (dataSource = null) => {
        const source = dataSource || allCours;
        let filtered = [...source];
        
        if (selectedGroupeId) {
            const groupeIdInt = parseInt(selectedGroupeId);
            filtered = filtered.filter(c => c.groupeId === groupeIdInt);
        }
        
        if (!showAll && selectedDate) {
            filtered = filtered.filter(c => c.jour === selectedDate);
        }
        
        if (searchTerm) {
            const t = searchTerm.toLowerCase();
            filtered = filtered.filter(c =>
                c.matiereNom?.toLowerCase().includes(t) ||
                c.salleNom?.toLowerCase().includes(t) ||
                c.groupeNom?.toLowerCase().includes(t) ||
                c.enseignantNom?.toLowerCase().includes(t)
            );
        }
        
        filtered.sort((a, b) => {
            if (a.jour !== b.jour) {
                return a.jour.localeCompare(b.jour);
            }
            const timeA = toMin(parseTime(a.heureDebut));
            const timeB = toMin(parseTime(b.heureDebut));
            return timeA - timeB;
        });
        
        setCours(filtered);
        setFilteredCours(filtered);
    };

    // ─── Gestion des conflits ──────────────────────────────────────────────

    const checkConflits = useCallback(async () => {
        if (!form.dateDebut || !form.heureDebut || !form.heureFin || !form.matiereId || !form.enseignantId || !form.salleId || !form.groupeId) {
            setVerificationConflits({ conflits: [], checking: false });
            return;
        }

        setVerificationConflits(prev => ({ ...prev, checking: true }));
        
        try {
            const dateObj = new Date(form.dateDebut + 'T12:00:00');
            let jourDeLaSemaine = dateObj.getDay();
            if (jourDeLaSemaine === 0) jourDeLaSemaine = 7;
            if (jourDeLaSemaine > 5) jourDeLaSemaine = 1;

            const result = await emploiService.verifierConflits({
                dateDebut: form.dateDebut,
                dateFin: form.dateFin || null,
                jourDeLaSemaine: jourDeLaSemaine,
                heureDebut: form.heureDebut,
                heureFin: form.heureFin,
                matiereId: parseInt(form.matiereId),
                enseignantId: parseInt(form.enseignantId),
                salleId: parseInt(form.salleId),
                groupeId: parseInt(form.groupeId),
                id: isEditing ? editingId : 0
            });
            
            setVerificationConflits({
                conflits: result.conflits || [],
                checking: false,
                hasConflits: result.hasConflits || false
            });
            
            if (result.hasConflits && result.conflits?.length > 0) {
                toast.error(result.message, { duration: 5000 });
            } else if (result.success && !result.hasConflits) {
                toast.success('Aucun conflit detecte', { duration: 1500 });
            }
        } catch (error) {
            console.error('Erreur vérification conflits:', error);
            setVerificationConflits({ conflits: [], checking: false });
        }
    }, [form, isEditing, editingId]);

    // ─── Handlers ──────────────────────────────────────────────────────────

    const handleGroupeChange = async (e) => {
        const groupeId = e.target.value;
        console.log('=== CHANGEMENT GROUPE ===', groupeId);
        
        setSelectedGroupeId(groupeId);
        setIsReloading(true);
        
        if (groupeId) {
            const groupe = groupes.find(g => g.id === parseInt(groupeId));
            setSelectedGroupe(groupe);
            if (viewMode === 'semaine') {
                await loadWeek();
            } else {
                await loadCoursByGroupe(parseInt(groupeId));
            }
        } else {
            setSelectedGroupe(null);
            if (viewMode === 'semaine') {
                await loadWeek();
            } else {
                await loadAllCours();
            }
        }
        
        setIsReloading(false);
    };

    const handleEdit = async (item) => {
        if (!item?.id) { toast.error('Impossible de modifier ce cours'); return; }
        setIsEditing(true);
        setEditingId(item.id);
        await loadEnseignantsByMatiere(item.matiereId);
        setForm({
            dateDebut: parseDate(item.dateDebut) || selectedDate,
            dateFin: item.dateFin ? parseDate(item.dateFin) : '',
            heureDebut: parseTime(item.heureDebut),
            heureFin: parseTime(item.heureFin),
            matiereId: item.matiereId ? String(item.matiereId) : '',
            enseignantId: item.enseignantId ? String(item.enseignantId) : '',
            salleId: item.salleId ? String(item.salleId) : '',
            groupeId: item.groupeId ? String(item.groupeId) : '',
            estPrioritaire: item.estPrioritaire || false,
            typeIntervenant: item.typeIntervenant || ''
        });
        setVerificationConflits({ conflits: [], checking: false });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditingId(null);
        setEnseignantsDisponibles([]);
        setVerificationConflits({ conflits: [], checking: false });
        setForm({ 
            dateDebut: selectedDate || new Date().toISOString().split('T')[0],
            dateFin: '',
            heureDebut: '', 
            heureFin: '', 
            matiereId: '', 
            enseignantId: '', 
            salleId: '', 
            groupeId: '',
            estPrioritaire: false,
            typeIntervenant: ''
        });
    };

    const handleOpenCloturer = (cours) => {
        setCloturerCoursId(cours.id);
        setCloturerDate(new Date().toISOString().split('T')[0]);
        setShowCloturerModal(true);
    };

    const handleCloturer = async () => {
        if (!cloturerCoursId || !cloturerDate) return;
        setLoading(true);
        try {
            const result = await emploiService.cloturer(cloturerCoursId, cloturerDate);
            if (result && result.success) {
                toast.success(`Cours cloture le ${new Date(cloturerDate).toLocaleDateString('fr-FR')}`);
                setShowCloturerModal(false);
                await loadAllCours();
                if (viewMode === 'semaine') {
                    await loadWeek();
                }
            } else {
                toast.error(result?.message || 'Erreur lors de la cloture');
            }
        } catch (err) {
            toast.error('Erreur lors de la cloture');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        console.log('=== DÉBUT SUBMIT ===');
        console.log('📋 Form data:', form);
        
        if (!form.dateDebut) { 
            toast.error('Veuillez saisir la date de debut'); 
            return; 
        }
        
        if (!form.matiereId) { 
            toast.error('Veuillez selectionner une matiere'); 
            return; 
        }
        
        const ensId = parseInt(form.enseignantId);
        if (!ensId || ensId <= 0) { 
            toast.error('Veuillez selectionner un enseignant'); 
            return; 
        }
        
        if (!form.salleId) { 
            toast.error('Veuillez selectionner une salle'); 
            return; 
        }
        
        if (!form.groupeId) { 
            toast.error('Veuillez selectionner un groupe'); 
            return; 
        }
        
        if (!form.heureDebut || !form.heureFin) { 
            toast.error('Veuillez definir les horaires'); 
            return; 
        }
        
        if (toMin(form.heureDebut) >= toMin(form.heureFin)) {
            toast.error("L'heure de debut doit etre inferieure a l'heure de fin");
            return;
        }

        if (form.dateFin && form.dateFin < form.dateDebut) {
            toast.error('La date de fin ne peut pas etre avant la date de debut');
            return;
        }

        const dateObj = new Date(form.dateDebut + 'T12:00:00');
        let jourDeLaSemaine = dateObj.getDay();
        if (jourDeLaSemaine === 0) jourDeLaSemaine = 7;
        if (jourDeLaSemaine < 1 || jourDeLaSemaine > 7) jourDeLaSemaine = 1;
        
        console.log('📅 JourDeLaSemaine calculé:', jourDeLaSemaine);

        if (verificationConflits.conflits?.length > 0) {
            const confirmSave = window.confirm(
                `ATTENTION : Des conflits ont ete detectes :\n\n${verificationConflits.conflits.join('\n')}\n\nVoulez-vous quand meme enregistrer ce cours ?`
            );
            if (!confirmSave) return;
        }

        setLoading(true);
        try {
            const payload = {
                dateDebut: form.dateDebut,
                dateFin: form.dateFin || null,
                jourDeLaSemaine: jourDeLaSemaine,
                heureDebut: form.heureDebut + ':00',
                heureFin: form.heureFin + ':00',
                matiereId: parseInt(form.matiereId),
                enseignantId: ensId,
                salleId: parseInt(form.salleId),
                groupeId: parseInt(form.groupeId),
                typeCours: 'Cours',
                session: 'Normale',
                estPrioritaire: form.estPrioritaire,
                typeIntervenant: form.estPrioritaire ? (form.typeIntervenant || 'Missionnaire') : null
            };

            console.log('📤 Payload envoyé:', JSON.stringify(payload, null, 2));

            let result;
            if (isEditing) {
                result = await emploiService.update(editingId, payload);
            } else if (form.estPrioritaire && form.bloquerSemaine) {
                if (!form.dateFin) {
                    toast.error('La date de fin est requise pour bloquer toute la semaine');
                    setLoading(false);
                    return;
                }
                result = await emploiService.createPrioritaireSemaine({
                    dateDebut: form.dateDebut,
                    dateFin: form.dateFin,
                    heureDebut: form.heureDebut + ':00',
                    heureFin: form.heureFin + ':00',
                    matiereId: parseInt(form.matiereId),
                    enseignantId: ensId,
                    salleId: parseInt(form.salleId),
                    groupeId: parseInt(form.groupeId),
                    typeIntervenant: form.typeIntervenant || 'Missionnaire'
                });
                if (result && result.success) {
                    await loadExamensAReprogrammer();
                }
            } else if (form.estPrioritaire) {
                result = await emploiService.createPrioritaire(payload);
                if (result && result.success) {
                    await loadExamensAReprogrammer();
                }
            } else {
                result = await emploiService.create(payload);
            }

            console.log('📥 Réponse:', result);

            if (result && result.success) {
                toast.success(result.message || (isEditing ? 'Cours modifie' : 'Cours ajoute'));
                handleCancelEdit();
                await loadAllCours();
                if (viewMode === 'semaine') {
                    await loadWeek();
                }
            } else {
                console.error('❌ Erreur API:', result);
                toast.error(result?.message || 'Erreur lors de l\'enregistrement');
                if (result?.conflits?.length > 0) {
                    setVerificationConflits({ conflits: result.conflits, checking: false, hasConflits: true });
                }
            }
        } catch (err) {
            console.error('❌ Erreur complète:', err);
            console.error('❌ Response data:', err.response?.data);
            const errorMessage = err.response?.data?.message || err.message || 'Erreur inconnue';
            toast.error(`Erreur: ${errorMessage}`);
        } finally { 
            setLoading(false); 
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Supprimer ce cours ?')) return;
        setLoading(true);
        try {
            const result = await emploiService.delete(id);
            if (result && result.success) {
                toast.success('Cours supprime');
                await loadAllCours();
                if (viewMode === 'semaine') {
                    await loadWeek();
                }
            } else {
                toast.error(result?.message || 'Erreur suppression');
            }
        } catch (err) { 
            console.error('Erreur:', err);
            toast.error('Erreur suppression'); 
        } finally { 
            setLoading(false); 
        }
    };

    const showAllCours = () => {
        setShowAll(true);
        setSelectedDate('');
        setSearchTerm('');
        setTimeout(() => {
            if (allCours.length > 0) {
                applyFilters();
            }
        }, 100);
    };

    const toggleShowAll = () => {
        const newShowAll = !showAll;
        setShowAll(newShowAll);
        if (newShowAll) {
            setSelectedDate('');
        }
        setTimeout(() => {
            if (allCours.length > 0) {
                applyFilters();
            }
        }, 100);
    };

    const prevWeek = () => {
        const d = new Date(weekStart + 'T12:00:00');
        d.setDate(d.getDate() - 7);
        const newWeekStart = d.toISOString().split('T')[0];
        setWeekStart(newWeekStart);
        loadWeek();
    };

    const nextWeek = () => {
        const d = new Date(weekStart + 'T12:00:00');
        d.setDate(d.getDate() + 7);
        const newWeekStart = d.toISOString().split('T')[0];
        setWeekStart(newWeekStart);
        loadWeek();
    };

    const goToCurrentWeek = () => {
        const today = new Date().toISOString().split('T')[0];
        const newWeekStart = getMondayOfWeek(today);
        setWeekStart(newWeekStart);
        loadWeek();
    };

    // ─── Effets ─────────────────────────────────────────────────────────────

  useEffect(() => {
    console.log('=== COMPOSANT MONTÉ - CHARGEMENT INITIAL ===');
    const init = async () => {
        // Vider le filtre par groupe
        setSelectedGroupeId('');
        setSelectedGroupe(null);
        
        await loadMatieresAndGroupes();
        await loadSalles();
        await loadGroupes();
        await loadExamensAReprogrammer();
        
        if (viewMode === 'semaine') {
            await loadWeek();
        } else {
            await loadAllCours();
        }
        setIsInitialLoad(false);
    };
    init();
}, []);

    useEffect(() => {
        if (allCours.length > 0 && !isReloading && !isInitialLoad) {
            applyFilters();
        }
    }, [selectedDate, searchTerm, showAll, allCours]);

    useEffect(() => {
        if (viewMode === 'semaine' && !isInitialLoad) {
            loadWeek();
        }
    }, [weekStart, viewMode, selectedGroupeId]);

    useEffect(() => {
        if (selectedGroupeId && groupes.length > 0 && !isInitialLoad) {
            if (viewMode === 'semaine') {
                loadWeek();
            } else {
                loadCoursByGroupe(parseInt(selectedGroupeId));
            }
        }
    }, [selectedGroupeId, viewMode, groupes.length]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (form.dateDebut && form.heureDebut && form.heureFin && form.matiereId && form.enseignantId && form.salleId && form.groupeId) {
                checkConflits();
            }
        }, 800);
        return () => clearTimeout(timer);
    }, [form.dateDebut, form.dateFin, form.heureDebut, form.heureFin, form.matiereId, form.enseignantId, form.salleId, form.groupeId, checkConflits]);

    // ─── Rendu ──────────────────────────────────────────────────────────────

    const renderWeekView = () => {
        const displayDates = getWeekDates(weekStart);
        const today = new Date().toISOString().split('T')[0];
        const occupied = {};

        const coursSemaine = weekCours || [];

        return (
            <div style={styles.gridWrapper}>
                <div style={styles.weekNav}>
                    <button style={styles.weekNavBtn} onClick={prevWeek}>◀ Semaine prec.</button>
                    <button style={{ ...styles.weekNavBtn, background: C.navy, color: C.sky }} onClick={goToCurrentWeek}>Aujourd'hui</button>
                    <button style={styles.weekNavBtn} onClick={nextWeek}>Semaine suiv. ▶</button>
                    <span style={styles.weekLabel}>
                        Semaine du {formatWeekRange(weekStart)}
                    </span>
                </div>

                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.thHeure}>Horaires</th>
                            {displayDates.map((date, i) => {
                                const jourSemaine = JOURS_SEMAINE[i];
                                const isToday = date === today;
                                return (
                                    <th key={date} style={styles.thJour(isToday)}>
                                        <div style={{ fontSize: '1rem', fontWeight: '800' }}>{jourSemaine}</div>
                                        <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>{formatDayHeader(date)}</div>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {SLOTS.map((slot, slotIdx) => {
                            const slotMin = toMin(slot.start);
                            const nextSlotMin = slotMin + 60;
                            return (
                                <tr key={slotIdx} style={{ height: `${ROW_HEIGHT}px` }}>
                                    <td style={styles.tdHeure}>{slot.label}</td>
                                    {displayDates.map((date, dayIdx) => {
                                        const cellKey = `${dayIdx}-${slotIdx}`;
                                        if (occupied[cellKey]) return null;

                                        const coursIci = coursSemaine.find(c => {
                                            if (!c || !c.jour) return false;
                                            const cDate = c.jour;
                                            const cStart = toMin(parseTime(c.heureDebut));
                                            return cDate === date && cStart >= slotMin && cStart < nextSlotMin;
                                        });

                                        if (!coursIci) {
                                            const isToday = date === today;
                                            return <td key={`${date}-${slotIdx}`} style={styles.tdCell} />;
                                        }

                                        const startMin = toMin(parseTime(coursIci.heureDebut));
                                        const endMin = toMin(parseTime(coursIci.heureFin));
                                        const durationH = Math.max(1, Math.round((endMin - startMin) / 60));

                                        for (let k = 1; k < durationH; k++) {
                                            occupied[`${dayIdx}-${slotIdx + k}`] = true;
                                        }

                                        const color = COLORS[coursIci.id % COLORS.length];
                                        const estActif = !coursIci.dateFin || new Date(coursIci.dateFin) >= new Date(date);

                                        return (
                                            <td
                                                key={`${date}-${slotIdx}`}
                                                style={{
                                                    ...styles.tdCell,
                                                    verticalAlign: 'middle',
                                                    height: `${durationH * ROW_HEIGHT}px`,
                                                    minHeight: `${durationH * ROW_HEIGHT}px`,
                                                    maxHeight: `${durationH * ROW_HEIGHT}px`,
                                                    padding: '5px',
                                                    border: `1px solid ${C.border}`,
                                                }}
                                                rowSpan={durationH}
                                                onMouseEnter={() => setHoveredId(coursIci.id)}
                                                onMouseLeave={() => setHoveredId(null)}
                                            >
                                                <div style={{
                                                    ...styles.coursBlock(color, durationH),
                                                    height: durationH > 1 ? `${durationH * ROW_HEIGHT - 10}px` : 'auto',
                                                    minHeight: durationH > 1 ? `${durationH * ROW_HEIGHT - 10}px` : `${ROW_HEIGHT - 10}px`,
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    justifyContent: 'center',
                                                    alignItems: 'center',
                                                    padding: durationH === 1 ? '6px 10px' : '10px 12px',
                                                    borderRadius: '10px',
                                                    background: color,
                                                    color: 'white',
                                                    fontSize: durationH === 1 ? '0.75rem' : '0.85rem',
                                                    boxShadow: '0 3px 10px rgba(0,0,0,0.12)',
                                                    borderLeft: estActif ? '4px solid rgba(0,0,0,0.2)' : '4px solid #ffc107',
                                                    opacity: estActif ? 1 : 0.5,
                                                    width: '100%',
                                                    boxSizing: 'border-box',
                                                    overflow: 'hidden',
                                                    transition: 'all 0.2s ease',
                                                }}>
                                                    <div style={{
                                                        fontWeight: '700',
                                                        fontSize: durationH === 1 ? '0.8rem' : '0.95rem',
                                                        lineHeight: '1.3',
                                                        textAlign: 'center',
                                                        marginBottom: durationH > 1 ? '3px' : '1px',
                                                        wordBreak: 'break-word'
                                                    }}>
                                                        {coursIci.matiereNom}
                                                    </div>
                                                    <div style={{
                                                        opacity: 0.9,
                                                        fontSize: durationH === 1 ? '0.65rem' : '0.75rem',
                                                        fontWeight: '500',
                                                        lineHeight: '1.2',
                                                        textAlign: 'center'
                                                    }}>
                                                        {coursIci.enseignantNom}
                                                    </div>
                                                    <div style={{
                                                        opacity: 0.85,
                                                        fontSize: durationH === 1 ? '0.6rem' : '0.75rem',
                                                        fontWeight: '500',
                                                        lineHeight: '1.2',
                                                        textAlign: 'center',
                                                        marginTop: '2px'
                                                    }}>
                                                        {coursIci.salleNom}
                                                    </div>
                                                    {coursIci.dateFin && (
                                                        <div style={{
                                                            fontSize: '0.55rem',
                                                            opacity: 0.7,
                                                            marginTop: '2px',
                                                            textAlign: 'center'
                                                        }}>
                                                            Fin: {new Date(coursIci.dateFin).toLocaleDateString('fr-FR')}
                                                        </div>
                                                    )}
                                                    <div style={{
                                                        display: 'flex',
                                                        gap: '5px',
                                                        marginTop: durationH > 1 ? '4px' : '2px',
                                                        justifyContent: 'center'
                                                    }}>
                                                        <button 
                                                            style={{ 
                                                                ...styles.actionBtn, 
                                                                padding: '3px 8px', 
                                                                fontSize: '0.6rem',
                                                                background: 'rgba(255,255,255,0.15)',
                                                                border: 'none',
                                                                borderRadius: '4px',
                                                                color: 'white',
                                                                cursor: 'pointer',
                                                                transition: 'background 0.2s'
                                                            }} 
                                                            onClick={() => handleEdit(coursIci)} 
                                                            title="Modifier"
                                                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
                                                            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                                                        >
                                                            E
                                                        </button>
                                                        <button 
                                                            style={{ 
                                                                ...styles.actionBtn, 
                                                                padding: '3px 8px', 
                                                                fontSize: '0.6rem',
                                                                background: 'rgba(255,255,255,0.15)',
                                                                border: 'none',
                                                                borderRadius: '4px',
                                                                color: 'white',
                                                                cursor: 'pointer',
                                                                transition: 'background 0.2s'
                                                            }} 
                                                            onClick={() => handleOpenCloturer(coursIci)} 
                                                            title="Cloturer le cours"
                                                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
                                                            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                                                        >
                                                            C
                                                        </button>
                                                        <button 
                                                            style={{ 
                                                                ...styles.actionBtn, 
                                                                padding: '3px 8px', 
                                                                fontSize: '0.6rem',
                                                                background: 'rgba(255,255,255,0.15)',
                                                                border: 'none',
                                                                borderRadius: '4px',
                                                                color: 'white',
                                                                cursor: 'pointer',
                                                                transition: 'background 0.2s'
                                                            }} 
                                                            onClick={() => handleDelete(coursIci.id)} 
                                                            title="Supprimer"
                                                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
                                                            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                                                        >
                                                            X
                                                        </button>
                                                    </div>
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        );
    };

    const renderListView = () => (
        <>
            <div style={styles.toolbar}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <input 
                        type="date" 
                        value={selectedDate} 
                        onChange={e => {
                            setSelectedDate(e.target.value);
                            if (e.target.value) {
                                setShowAll(false);
                            }
                        }} 
                        style={styles.dateInput} 
                    />
                    <button 
                        onClick={() => {
                            setShowAll(false);
                            if (selectedDate) {
                                applyFilters();
                            } else {
                                toast.warning('Veuillez selectionner une date');
                            }
                        }} 
                        style={styles.btn(C.navy)}
                    >
                        <FontAwesomeIcon icon={faSearch} /> Filtrer par date
                    </button>
                    <button onClick={showAllCours} style={styles.btn('white')}>
                        <FontAwesomeIcon icon={faTimes} /> Tout afficher
                    </button>
                    <button 
                        onClick={toggleShowAll} 
                        style={styles.btn(showAll ? C.success : 'white')}
                    >
                        <FontAwesomeIcon icon={showAll ? faEye : faEyeSlash} />
                        {showAll ? 'Tous les cours' : 'Cours du jour'}
                    </button>
                </div>
                <input 
                    type="text" 
                    placeholder="Rechercher par matiere, salle, enseignant..." 
                    value={searchTerm} 
                    onChange={e => setSearchTerm(e.target.value)} 
                    style={styles.searchInput} 
                />
            </div>

            <h3 style={styles.sectionTitle}>
                <FontAwesomeIcon icon={faCalendarAlt} /> 
                {showAll ? 'Tous les cours' : (selectedDate ? `Cours du ${formatDateLong(selectedDate)}` : 'Cours du jour')}
                {selectedGroupe && (
                    <span style={styles.badge(C.sky)}>
                        <FontAwesomeIcon icon={faUsers} /> {getGroupeDisplayName(selectedGroupe)}
                    </span>
                )}
                <span style={{ fontSize: '0.8rem', fontWeight: '400', color: C.textMuted, marginLeft: '8px' }}>
                    ({filteredCours.length} cours affiches)
                </span>
                <span style={{ fontSize: '0.7rem', fontWeight: '400', color: C.textMuted, marginLeft: '8px' }}>
                    Total: {allCours.length} cours
                </span>
            </h3>

            {loading && allCours.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px', color: C.textMuted }}>
                    <FontAwesomeIcon icon={faSpinner} spin size="2x" />
                    <p>Chargement...</p>
                </div>
            ) : filteredCours.length === 0 ? (
                <div style={styles.emptyState}>
                    <FontAwesomeIcon icon={faCalendarAlt} style={styles.emptyIcon} />
                    <h3 style={styles.emptyTitle}>
                        {showAll ? 'Aucun cours disponible' : 'Aucun cours planifie ce jour'}
                    </h3>
                    <p style={styles.emptyText}>
                        {selectedGroupe 
                            ? `Pour le groupe ${getGroupeDisplayName(selectedGroupe)}` 
                            : 'Ajoutez un cours via le formulaire ci-dessus'}
                        {!showAll && selectedDate && ' pour cette date'}
                    </p>
                    {allCours.length > 0 && (
                        <p style={{ color: C.muted, fontSize: '0.85rem', marginTop: '10px' }}>
                            {allCours.length} cours disponibles au total
                        </p>
                    )}
                </div>
            ) : (
                <div style={styles.coursGrid}>
                    {filteredCours.map((c, idx) => {
                        const estActif = !c.dateFin || new Date(c.dateFin) >= new Date();
                        return (
                        <div key={c.id || idx} style={{ ...styles.coursCard, opacity: estActif ? 1 : 0.75 }}>
                            <div style={styles.cardHeader(COLORS[c.id ? c.id % COLORS.length : idx % COLORS.length])}>
                                <span style={{ fontWeight: '700' }}>
                                    <FontAwesomeIcon icon={faClock} style={{ marginRight: '6px' }} />
                                    {parseTime(c.heureDebut)} – {parseTime(c.heureFin)}
                                </span>
                                <div>
                                    {!estActif && (
                                        <span style={{ marginRight: '8px', fontSize: '0.65rem', background: '#ffc107', color: '#000', padding: '2px 6px', borderRadius: '6px', fontWeight: '700' }}>
                                            Termine
                                        </span>
                                    )}
                                    <button style={styles.actionBtn} onClick={() => handleEdit(c)} title="Modifier">
                                        <FontAwesomeIcon icon={faEdit} />
                                    </button>
                                    <button style={styles.actionBtn} onClick={() => handleOpenCloturer(c)} title="Cloturer" disabled={!estActif}>
                                        C
                                    </button>
                                    <button style={styles.actionBtn} onClick={() => handleDelete(c.id)} title="Supprimer">
                                        <FontAwesomeIcon icon={faTrash} />
                                    </button>
                                </div>
                            </div>
                            <div style={styles.cardBody}>
                                <h3 style={styles.coursTitle}>{c.matiereNom}</h3>
                                <div style={styles.infoItem}>
                                    <FontAwesomeIcon icon={faCalendarAlt} />
                                    Debut : <strong style={styles.infoStrong}>{c.dateDebut ? new Date(c.dateDebut).toLocaleDateString('fr-FR') : '—'}</strong>
                                    {c.dateFin && (
                                        <span style={{ marginLeft: '8px', color: C.danger }}>
                                            → Fin : <strong>{new Date(c.dateFin).toLocaleDateString('fr-FR')}</strong>
                                        </span>
                                    )}
                                    {!c.dateFin && (
                                        <span style={{ marginLeft: '8px', color: C.success, fontSize: '0.78rem' }}>Actif</span>
                                    )}
                                </div>
                                <div style={styles.infoItem}>
                                    <FontAwesomeIcon icon={faDoorOpen} />
                                    Salle : <strong style={styles.infoStrong}>{c.salleNom}</strong>
                                </div>
                                <div style={styles.infoItem}>
                                    <FontAwesomeIcon icon={faUsers} />
                                    Groupe : <strong style={styles.infoStrong}>{c.groupeNom}</strong>
                                </div>
                                <div style={styles.infoItem}>
                                    <FontAwesomeIcon icon={faChalkboardTeacher} />
                                    Enseignant : <strong style={styles.infoStrong}>{c.enseignantNom}</strong>
                                </div>
                            </div>
                        </div>
                        );
                    })}
                </div>
            )}
        </>
    );

    const renderFilterBar = () => (
        <div style={styles.filterBar} className="card-animation">
            <div style={styles.filterLabel}>
                <FontAwesomeIcon icon={faUsers} style={{ color: C.navy }} />
                Filtrer par groupe :
            </div>
            <select 
                style={styles.filterSelect} 
                value={selectedGroupeId} 
                onChange={handleGroupeChange}
                disabled={isReloading || loading || groupes.length === 0}
            >
                <option value="">-- Tous les groupes --</option>
                {groupes.length === 0 ? (
                    <option value="" disabled>Chargement des groupes...</option>
                ) : (
                    groupes.map(g => (
                        <option key={g.id} value={g.id}>
                            {getGroupeDisplayName(g)}
                        </option>
                    ))
                )}
            </select>
            {isReloading && (
                <div style={{ color: C.info, fontSize: '0.8rem' }}>
                    <FontAwesomeIcon icon={faSpinner} spin /> Rechargement...
                </div>
            )}
            {selectedGroupe && !isReloading && groupes.length > 0 && (
                <div style={styles.filterInfo}>
                    <FontAwesomeIcon icon={faCheckCircle} style={{ color: C.success }} />
                    Affichage des cours pour : <strong>{getGroupeDisplayName(selectedGroupe)}</strong>
                    <span style={{ marginLeft: '10px', fontSize: '0.8rem', color: C.textMuted }}>
                        ({filteredCours.length} cours)
                    </span>
                </div>
            )}
            {!selectedGroupe && groupes.length > 0 && !isReloading && (
                <div style={styles.filterInfo}>
                    <FontAwesomeIcon icon={faEye} style={{ color: C.info }} />
                    Affichage de tous les cours ({filteredCours.length} cours)
                </div>
            )}
            {groupes.length === 0 && !isReloading && (
                <div style={{ color: C.danger, fontSize: '0.8rem' }}>
                    <FontAwesomeIcon icon={faExclamationTriangle} /> Aucun groupe charge
                </div>
            )}
            <div style={{ marginLeft: 'auto', color: C.textMuted, fontSize: '0.8rem' }}>
                <FontAwesomeIcon icon={faInfoCircle} /> {allCours.length} cours au total
                <span style={{ marginLeft: '10px' }}>
                    | {groupes.length} groupes
                </span>
            </div>
        </div>
    );

    const forceReloadGroupes = async () => {
    setLoading(true);
    try {
        console.log('=== FORCER RECHARGEMENT GROUPES ===');
        const res = await api.get('/Groupe');
        console.log('Réponse:', res.data);
        
        if (res.data && res.data.success) {
            const data = res.data.data || [];
            setGroupes(data);
            toast.success(`${data.length} groupes chargés`);
            
            // NE PAS SÉLECTIONNER AUTOMATIQUEMENT LE PREMIER GROUPE
            // Garder le filtre vide
            
            if (viewMode === 'semaine') {
                await loadWeek();
            } else {
                await loadAllCours();
            }
        } else {
            toast.error('Erreur lors du chargement des groupes');
        }
    } catch (e) {
        console.error('Erreur:', e);
        toast.error('Erreur lors du rechargement');
    } finally {
        setLoading(false);
    }
};

    // ─── Render principal ──────────────────────────────────────────────────

    return (
        <div style={styles.container}>
            <style>
                {`
                    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                    @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                    @keyframes fadeIn { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
                    .card-animation { animation: fadeInUp 0.5s ease-out; }
                    button:hover { transform: translateY(-2px); }
                    .btn-primary:hover { box-shadow: 0 5px 15px rgba(13,27,75,0.2); }
                    input:focus, select:focus { outline: none; border-color: ${C.sky} !important; box-shadow: 0 0 0 3px rgba(137,196,225,0.2); }
                `}
            </style>

            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>
                        Planification des cours
                    </h1>
                    <p style={styles.subtitle}>Gerez l'emploi du temps des groupes</p>
                </div>
                <div style={styles.headerBtns}>
                    <button 
                        onClick={() => setViewMode(viewMode === 'liste' ? 'semaine' : 'liste')} 
                        style={styles.btn(viewMode === 'semaine' ? C.navy : 'white')}
                    >
                        <FontAwesomeIcon icon={viewMode === 'semaine' ? faList : faTable} />
                        {viewMode === 'semaine' ? 'Vue liste' : 'Vue semaine'}
                    </button>
                    <button 
                        onClick={() => { handleCancelEdit(); setShowForm(!showForm); }} 
                        style={styles.btn()}
                    >
                        <FontAwesomeIcon icon={showForm ? faTimes : faPlus} />
                        {showForm ? 'Masquer le formulaire' : 'Ajouter un cours'}
                    </button>
                    
                </div>
            </div>

            {renderFilterBar()}

            {examensAReprogrammer.length > 0 && (
                <div style={{
                    background: '#FFF3E0',
                    border: `2px solid ${C.warning}`,
                    borderRadius: '16px',
                    padding: '18px 22px',
                    marginBottom: '24px'
                }} className="card-animation">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '800', color: '#E65100', marginBottom: '14px', fontSize: '0.95rem' }}>
                        <FontAwesomeIcon icon={faExclamationTriangle} />
                        {examensAReprogrammer.length} examen{examensAReprogrammer.length > 1 ? 's' : ''} à reprogrammer (conflit avec un cours prioritaire)
                    </div>
                    {examensAReprogrammer.map(ex => (
                        <div key={ex.id} style={{
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            padding: '12px 16px', background: 'white', borderRadius: '10px', marginBottom: '8px',
                            border: `1px solid ${C.border}`
                        }}>
                            <div style={{ fontSize: '0.85rem' }}>
                                <strong style={{ color: C.navy }}>{ex.examenMatiereNom}</strong> — {ex.examenGroupeNom}
                                <div style={{ color: C.textMuted, fontSize: '0.78rem', marginTop: '2px' }}>
                                    Prévu le {ex.examenDateOriginale} — en conflit avec {ex.coursPrioritaireInfo}
                                </div>
                            </div>
                            <button
                                onClick={() => handleTraiterExamen(ex.id)}
                                style={{
                                    padding: '7px 16px', background: C.warning, color: '#000',
                                    border: 'none', borderRadius: '8px', cursor: 'pointer',
                                    fontWeight: '700', fontSize: '0.78rem', whiteSpace: 'nowrap'
                                }}
                            >
                                Marquer comme traité
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {showForm && (
                <div style={styles.formCard} className="card-animation">
                    <h3 style={styles.formTitle}>
                        <FontAwesomeIcon icon={isEditing ? faEdit : faPlus} />
                        {isEditing ? 'Modifier un cours' : 'Ajouter un cours'}
                        {isEditing && <span style={styles.badge('#ff9800')}>ID : {editingId}</span>}
                    </h3>
                    
                    {verificationConflits.conflits?.length > 0 && (
                        <div style={styles.conflitWarning}>
                            <div style={styles.conflitTitle}>
                                <FontAwesomeIcon icon={faExclamationTriangle} />
                                Conflits detectes
                            </div>
                            <ul style={styles.conflitList}>
                                {verificationConflits.conflits.map((conflit, idx) => (
                                    <li key={idx} style={styles.conflitItem}>{conflit}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                    
                    {verificationConflits.checking && (
                        <div style={styles.verificationIndicator}>
                            <FontAwesomeIcon icon={faSpinner} spin />
                            Verification des disponibilites...
                        </div>
                    )}
                    
                    <form onSubmit={handleSubmit}>
                        <div style={styles.formGrid}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Date de debut *</label>
                                <input
                                    type="date"
                                    value={form.dateDebut}
                                    onChange={e => setForm({ ...form, dateDebut: e.target.value })}
                                    style={styles.input}
                                    required
                                />
                                <small style={{ color: C.muted, fontSize: '0.7rem', marginTop: '3px' }}>Quand commence ce cours dans le semestre</small>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Date de fin (optionnel)</label>
                                <input
                                    type="date"
                                    value={form.dateFin}
                                    onChange={e => setForm({ ...form, dateFin: e.target.value })}
                                    style={styles.input}
                                    min={form.dateDebut}
                                />
                                <small style={{ color: C.success, fontSize: '0.7rem', marginTop: '3px' }}>Laisser vide = cours toujours actif</small>
                            </div>
                        </div>
                        <div style={styles.formGrid}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Heure debut *</label>
                                <input type="time" value={form.heureDebut} onChange={e => setForm({ ...form, heureDebut: e.target.value })} style={styles.input} required />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Heure fin *</label>
                                <input type="time" value={form.heureFin} onChange={e => setForm({ ...form, heureFin: e.target.value })} style={styles.input} required />
                            </div>
                        </div>
                        <div style={styles.formGrid}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Matiere *</label>
                                <select value={form.matiereId} onChange={e => { const id = e.target.value; setForm({ ...form, matiereId: id, enseignantId: '' }); loadEnseignantsByMatiere(id); }} style={styles.select} required>
                                    <option value="">-- Selectionner --</option>
                                    {matieres.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Groupe *</label>
                                <select value={form.groupeId} onChange={e => setForm({ ...form, groupeId: e.target.value })} style={styles.select} required>
                                    <option value="">-- Selectionner --</option>
                                    {groupes.map(g => (<option key={g.id} value={g.id}>{getGroupeDisplayName(g)}</option>))}
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Salle *</label>
                                <select value={form.salleId} onChange={e => setForm({ ...form, salleId: e.target.value })} style={styles.select} required>
                                    <option value="">-- Selectionner --</option>
                                    {salles.map(s => <option key={s.id} value={s.id}>{s.nom}</option>)}
                                </select>
                            </div>
                        </div>
                        <div style={styles.formGrid}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Enseignant *</label>
                                <select value={form.enseignantId} onChange={e => setForm({ ...form, enseignantId: e.target.value })} style={styles.select} required disabled={!form.matiereId}>
                                    <option value="">-- Selectionner un enseignant --</option>
                                    {enseignantsDisponibles.map(e => (<option key={e.enseignantId} value={e.enseignantId}>{e.titreNomAppel || `${e.titre || ''} ${e.nomAppel || e.prenom || ''}`}</option>))}
                                </select>
                                {form.enseignantId && (<small style={styles.selectedInfo}> {enseignantsDisponibles.find(e => String(e.enseignantId) === String(form.enseignantId))?.titreNomAppel || ''}</small>)}
                            </div>
                        </div>

                        <div style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '12px',
                            padding: '16px 18px',
                            background: form.estPrioritaire ? '#FFF3E0' : '#F8FAFC',
                            border: `2px solid ${form.estPrioritaire ? C.warning : C.border}`,
                            borderRadius: '12px',
                            marginBottom: '20px',
                            transition: 'all 0.2s ease'
                        }}>
                            <input
                                type="checkbox"
                                id="estPrioritaire"
                                checked={form.estPrioritaire}
                                onChange={(e) => setForm({ ...form, estPrioritaire: e.target.checked })}
                                style={{ width: '20px', height: '20px', cursor: 'pointer', marginTop: '2px' }}
                            />
                            <label htmlFor="estPrioritaire" style={{ cursor: 'pointer', flex: 1 }}>
                                <div style={{ fontWeight: '700', color: C.navy, fontSize: '0.92rem' }}>
                                    🎓 Cours prioritaire (Enseignant Missionnaire)
                                </div>
                                <div style={{ fontSize: '0.78rem', color: C.textMuted, marginTop: '3px' }}>
                                    Les cours en conflit ce jour-là seront automatiquement mis en pause. Les examens en conflit seront signalés pour reprogrammation manuelle.
                                </div>
                                {form.estPrioritaire && (
                                    <>
                                        {/* 1. Le SELECT du type d'intervenant */}
                                        <select
                                            value={form.typeIntervenant}
                                            onChange={(e) => setForm({ ...form, typeIntervenant: e.target.value })}
                                            style={{ ...styles.select, marginTop: '10px', maxWidth: '260px' }}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <option value="">-- Type d'intervenant --</option>
                                            <option value="Missionnaire">Missionnaire</option>
                                            <option value="Intervenant externe">Intervenant externe</option>
                                            <option value="Autre">Autre</option>
                                        </select>

                                        {/* 2. La CHECKBOX pour bloquer toute la semaine, juste en dessous */}
                                        <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <input
                                                type="checkbox"
                                                id="bloquerSemaine"
                                                checked={form.bloquerSemaine}
                                                onChange={(e) => setForm({ ...form, bloquerSemaine: e.target.checked })}
                                                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                            <label
                                                htmlFor="bloquerSemaine"
                                                style={{ fontSize: '0.82rem', color: C.navy, fontWeight: '600', cursor: 'pointer' }}
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                Bloquer toute la semaine (Lundi → Vendredi) entre la date de début et la date de fin
                                            </label>
                                        </div>
                                    </>
                                )}
                            </label>
                        </div>

                        <button type="submit" disabled={loading} style={styles.submitBtn(verificationConflits.conflits?.length > 0)}>
                            {loading ? <><FontAwesomeIcon icon={faSpinner} spin /> {isEditing ? 'Modification...' : 'Ajout...'}</> : 
                             verificationConflits.conflits?.length > 0 ? 
                             <><FontAwesomeIcon icon={faExclamationTriangle} /> Enregistrer malgre les conflits</> :
                             <><FontAwesomeIcon icon={faSave} /> {isEditing ? 'Modifier le cours' : 'Ajouter le cours'}</>}
                        </button>
                        {isEditing && (<button type="button" onClick={handleCancelEdit} style={styles.cancelBtn}><FontAwesomeIcon icon={faTimes} /> Annuler la modification</button>)}
                    </form>
                </div>
            )}

            {viewMode === 'liste' ? renderListView() : renderWeekView()}

            {showCloturerModal && (
                <div style={styles.modalOverlay} onClick={() => setShowCloturerModal(false)}>
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h2 style={styles.modalH2}>
                                Cloturer un cours
                            </h2>
                            <button style={styles.closeBtn} onClick={() => setShowCloturerModal(false)}>
                                <FontAwesomeIcon icon={faTimes} />
                            </button>
                        </div>
                        <div style={styles.formBody}>
                            <div style={{ ...styles.infoBox, marginBottom: '20px' }}>
                                <FontAwesomeIcon icon={faInfoCircle} style={{ color: C.warning }} />
                                <span style={{ marginLeft: '8px', fontSize: '0.9rem' }}>
                                    Cloturer un cours lui attribue une <strong>date de fin</strong>.
                                    Il ne s'affichera plus dans les semaines suivant cette date,
                                    mais restera visible dans l'historique.
                                </span>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Date de fin du cours *</label>
                                <input
                                    type="date"
                                    value={cloturerDate}
                                    onChange={e => setCloturerDate(e.target.value)}
                                    style={styles.input}
                                    required
                                />
                            </div>
                            <div style={styles.modalButtons}>
                                <button
                                    style={{ ...styles.btnSave, background: `linear-gradient(135deg, ${C.warning}, #f57c00)` }}
                                    onClick={handleCloturer}
                                    disabled={!cloturerDate || loading}
                                >
                                    {loading ? <><FontAwesomeIcon icon={faSpinner} spin /> Cloture...</> : <>Cloturer ce cours</>}
                                </button>
                                <button style={styles.btnCancel} onClick={() => setShowCloturerModal(false)}>
                                    Annuler
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GererEmploi;