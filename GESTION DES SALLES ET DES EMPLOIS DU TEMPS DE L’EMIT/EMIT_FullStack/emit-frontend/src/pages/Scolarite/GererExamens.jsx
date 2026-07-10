// pages/Scolarite/GererExamens.jsx
import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faCalendarAlt, faClock, faChalkboardTeacher, faDoorOpen,
    faUsers, faSearch, faSpinner, faEdit, faTrash, faPlus,
    faTimes, faSave, faExclamationTriangle, faCheckCircle,
    faCalendarCheck, faBook, faBuilding, faFilter,
    faGraduationCap, faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import api from '../../services/api';
import emploiService from '../../services/emploiService';
import toast from 'react-hot-toast';

const C = {
    navy: '#0D1B4B',
    navyLight: '#1A3060',
    sky: '#89C4E1',
    border: '#C8DFF0',
    muted: '#7A9BBD',
    white: '#FFFFFF',
    danger: '#ef4444',
    success: '#22c55e',
    warning: '#ffc107',
    bgPage: '#F0F6FC',
    examen: '#DC3545',
    rattrapage: '#FF6B6B'
};

const COLORS = ['#DC3545', '#0D1B4B', '#1E3A8A', '#0284C7', '#0EA5E9'];

const GererExamens = () => {
    const [examens, setExamens] = useState([]);
    const [filteredExamens, setFilteredExamens] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [matieres, setMatieres] = useState([]);
    const [salles, setSalles] = useState([]);
    const [groupes, setGroupes] = useState([]);
    const [enseignants, setEnseignants] = useState([]);
    const [selectedSession, setSelectedSession] = useState('Toutes');
    const [verificationConflits, setVerificationConflits] = useState({ conflits: [], checking: false });
    const [showPassed, setShowPassed] = useState(false);

    const [form, setForm] = useState({
        dateDebut: new Date().toISOString().split('T')[0],
        heureDebut: '',
        matiereId: '',
        enseignantId: '',
        salleId: '',
        groupeId: '',
        typeCours: 'Examen',
        session: 'Normale'
    });

    // Fonction pour formater l'heure (HH:MM)
    const formatHeure = (timeStr) => {
        if (!timeStr) return '';
        if (timeStr.includes(':')) {
            const parts = timeStr.split(':');
            return `${parts[0]}:${parts[1]}`;
        }
        return timeStr;
    };

    // Styles
    const styles = {
        container: { padding: '24px', maxWidth: '1500px', margin: '0 auto', fontFamily: "'Segoe UI', sans-serif" },
        header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '20px' },
        title: { color: C.navy, fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: '12px', fontWeight: '600', letterSpacing: '-0.5px' },
        subtitle: { color: C.muted, marginTop: '5px', fontSize: '0.95rem' },
        headerBtns: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
        btn: (bg = 'white', color = null) => ({
            background: bg,
            color: color || (bg === 'white' ? C.navy : 'white'),
            border: bg === 'white' ? `2px solid ${C.border}` : 'none',
            padding: '10px 18px',
            borderRadius: '12px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: '600',
            fontSize: '0.88rem',
            transition: 'all 0.3s ease',
            boxShadow: bg === 'white' ? 'none' : '0 4px 12px rgba(13,27,75,0.15)',
        }),
        formCard: { background: 'white', border: `1px solid ${C.border}`, borderRadius: '24px', padding: '28px', marginBottom: '32px', boxShadow: '0 8px 30px rgba(13,27,75,0.05)' },
        formTitle: { color: C.navy, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '800', fontSize: '1.3rem' },
        formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '20px' },
        formGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
        label: { color: C.navy, fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.5px' },
        input: { width: '100%', padding: '11px 14px', background: '#F8FAFC', border: `2px solid ${C.border}`, borderRadius: '10px', color: C.navy, fontSize: '0.9rem', boxSizing: 'border-box', outline: 'none', transition: 'all 0.25s ease' },
        select: { width: '100%', padding: '11px 14px', background: '#F8FAFC', border: `2px solid ${C.border}`, borderRadius: '10px', color: C.navy, fontSize: '0.9rem', cursor: 'pointer', outline: 'none', transition: 'all 0.25s ease' },
        submitBtn: { width: '100%', padding: '13px', background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navyLight} 100%)`, color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.95rem', transition: 'all 0.3s ease', boxShadow: '0 4px 12px rgba(13,27,75,0.15)' },
        cancelBtn: { width: '100%', padding: '12px', background: 'white', color: C.navy, border: `2px solid ${C.border}`, borderRadius: '12px', cursor: 'pointer', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '10px', transition: 'all 0.3s ease' },
        filterBar: { display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '24px', padding: '16px 20px', background: 'white', border: `1px solid ${C.border}`, borderRadius: '16px', flexWrap: 'wrap' },
        filterSelect: { padding: '8px 14px', background: '#F8FAFC', border: `2px solid ${C.border}`, borderRadius: '10px', color: C.navy, fontSize: '0.85rem', cursor: 'pointer', outline: 'none', minWidth: '180px' },
        searchInput: { padding: '10px 14px', background: 'white', border: `2px solid ${C.border}`, borderRadius: '10px', color: C.navy, width: '260px', outline: 'none' },
        sectionTitle: { marginBottom: '20px', color: C.navy, fontSize: '1.25rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
        badge: (bg) => ({ background: bg || C.navy, padding: '4px 12px', borderRadius: '20px', fontSize: '0.72rem', color: 'white', marginLeft: '8px', fontWeight: '700' }),
        emptyState: { textAlign: 'center', padding: '60px 20px', background: 'white', border: `1px solid ${C.border}`, borderRadius: '20px' },
        emptyIcon: { fontSize: '56px', color: C.sky, opacity: 0.7, marginBottom: '20px' },
        emptyTitle: { color: C.navy, marginTop: '16px', fontWeight: '800', fontSize: '1.2rem' },
        emptyText: { color: C.muted },
        coursGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' },
        coursCard: { background: 'white', border: `1px solid ${C.border}`, borderRadius: '20px', overflow: 'hidden', transition: 'transform 0.3s ease, box-shadow 0.3s ease', boxShadow: '0 4px 20px rgba(13,27,75,0.03)' },
        cardHeader: (color) => ({ padding: '14px 20px', background: color || C.navy, color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '700' }),
        actionBtn: { background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', cursor: 'pointer', padding: '6px 10px', borderRadius: '8px', marginLeft: '6px', transition: 'background 0.2s' },
        cardBody: { padding: '20px' },
        coursTitle: { margin: '0 0 12px', color: C.navy, fontSize: '1.15rem', fontWeight: '800' },
        infoItem: { display: 'flex', alignItems: 'center', gap: '8px', color: C.muted, fontSize: '0.88rem', marginBottom: '8px' },
        infoStrong: { color: C.navyLight, marginLeft: '4px', fontWeight: '600' },
        conflitWarning: { background: 'rgba(239, 68, 68, 0.08)', border: `2px solid ${C.danger}`, borderRadius: '14px', padding: '16px', marginBottom: '24px' },
        conflitTitle: { color: C.danger, fontWeight: '700', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.95rem' },
        conflitList: { margin: '0', paddingLeft: '20px', color: C.danger, fontSize: '0.88rem' },
        conflitItem: { marginBottom: '4px' },
        verificationIndicator: { fontSize: '0.78rem', color: C.muted, marginTop: '5px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '600' },
        selectedInfo: { marginTop: '5px', color: C.success, fontSize: '0.78rem', fontWeight: '600' },
        infoBox: { 
            background: '#f0f7ff', 
            border: `1px solid ${C.sky}`, 
            borderRadius: '10px', 
            padding: '12px 16px', 
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
        },
        sessionBadge: (session) => ({
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.7rem',
            fontWeight: '700',
            background: session === 'Rattrapage' ? C.rattrapage : C.success,
            color: 'white',
            display: 'inline-block'
        }),
        passedToggle: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            fontSize: '0.8rem',
            color: C.muted
        }
    };

    const loadExamens = async () => {
        setLoading(true);
        try {
            const result = await emploiService.getExamens();
            if (result.success) {
                setExamens(result.data);
                filterExamens(result.data);
                if (result.stats) {
                    console.log(`Examens: ${result.stats.total} total, ${result.stats.normale} Normale, ${result.stats.rattrapage} Rattrapage`);
                }
            }
        } catch (error) {
            toast.error('Erreur chargement des examens');
        } finally {
            setLoading(false);
        }
    };

    const loadReferences = async () => {
        try {
            const [mr, sr, gr, er] = await Promise.all([
                api.get('/Matiere'),
                api.get('/Salle'),
                api.get('/Groupe'),
                api.get('/Enseignant')
            ]);
            
            if (mr.data.success) setMatieres(mr.data.data || []);
            if (sr.data.success) setSalles(sr.data.data || []);
            if (gr.data.success) setGroupes(gr.data.data || []);
            if (er.data.success) setEnseignants(er.data.data || []);
        } catch (error) {
            console.error('Erreur chargement références:', error);
        }
    };

    useEffect(() => {
        loadExamens();
        loadReferences();
    }, []);

    useEffect(() => {
        filterExamens(examens);
    }, [searchTerm, selectedSession, showPassed]);

    const filterExamens = (data = null) => {
        const source = data || examens;
        let filtered = [...source];
        const today = new Date().toISOString().split('T')[0];
        
        if (selectedSession !== 'Toutes') {
            filtered = filtered.filter(e => e.session === selectedSession);
        }
        
        if (searchTerm) {
            const t = searchTerm.toLowerCase();
            filtered = filtered.filter(e =>
                e.matiereNom?.toLowerCase().includes(t) ||
                e.salleNom?.toLowerCase().includes(t) ||
                e.groupeNom?.toLowerCase().includes(t) ||
                e.enseignantNom?.toLowerCase().includes(t)
            );
        }
        
        if (!showPassed) {
            filtered = filtered.filter(e => {
                const dateExamen = e.dateDebut ? e.dateDebut.split('T')[0] : '';
                return dateExamen >= today;
            });
        }
        
        filtered.sort((a, b) => {
            const dateA = a.dateDebut || '';
            const dateB = b.dateDebut || '';
            return dateA.localeCompare(dateB);
        });
        
        setFilteredExamens(filtered);
    };

    const handleEdit = (examen) => {
        setIsEditing(true);
        setEditingId(examen.id);
        setForm({
            dateDebut: examen.dateDebut || new Date().toISOString().split('T')[0],
            heureDebut: formatHeure(examen.heureDebut),
            matiereId: String(examen.matiereId || ''),
            enseignantId: String(examen.enseignantId || ''),
            salleId: String(examen.salleId || ''),
            groupeId: String(examen.groupeId || ''),
            typeCours: 'Examen',
            session: examen.session || 'Normale'
        });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetForm = () => {
        setForm({
            dateDebut: new Date().toISOString().split('T')[0],
            heureDebut: '',
            matiereId: '',
            enseignantId: '',
            salleId: '',
            groupeId: '',
            typeCours: 'Examen',
            session: 'Normale'
        });
        setVerificationConflits({ conflits: [], checking: false });
    };

    const handleCancel = () => {
        setShowForm(false);
        setIsEditing(false);
        setEditingId(null);
        resetForm();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!form.dateDebut) {
            toast.error('Veuillez sélectionner la date de l\'examen');
            return;
        }
        if (!form.heureDebut) {
            toast.error('Veuillez saisir l\'heure de début');
            return;
        }
        if (!form.matiereId) {
            toast.error('Veuillez sélectionner une matière');
            return;
        }
        if (!form.enseignantId) {
            toast.error('Veuillez sélectionner un enseignant');
            return;
        }
        if (!form.salleId) {
            toast.error('Veuillez sélectionner une salle');
            return;
        }
        if (!form.groupeId) {
            toast.error('Veuillez sélectionner un groupe');
            return;
        }

        setLoading(true);
        
        try {
            const payload = {
                dateDebut: form.dateDebut,
                dateFin: null,
                jourDeLaSemaine: new Date(form.dateDebut).getDay() || 1,
                heureDebut: form.heureDebut + ':00',
                heureFin: (parseInt(form.heureDebut.split(':')[0]) + 2) + ':00:00',
                matiereId: parseInt(form.matiereId),
                enseignantId: parseInt(form.enseignantId),
                salleId: parseInt(form.salleId),
                groupeId: parseInt(form.groupeId),
                typeCours: 'Examen',
                session: form.session || 'Normale'
            };

            let result;
            if (isEditing) {
                result = await emploiService.update(editingId, payload);
            } else {
                result = await emploiService.create(payload);
            }

            if (result && result.success) {
                toast.success(isEditing ? 'Examen modifié avec succès' : 'Examen ajouté avec succès');
                handleCancel();
                loadExamens();
            } else {
                toast.error(result?.message || 'Erreur lors de l\'enregistrement');
                if (result?.conflits?.length > 0) {
                    setVerificationConflits({ conflits: result.conflits, checking: false });
                }
            }
        } catch (error) {
            console.error('Erreur:', error);
            toast.error(error.response?.data?.message || 'Erreur lors de l\'enregistrement');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Supprimer cet examen ?')) return;
        setLoading(true);
        try {
            const result = await emploiService.delete(id);
            if (result && result.success) {
                toast.success('Examen supprimé');
                loadExamens();
            } else {
                toast.error(result?.message || 'Erreur suppression');
            }
        } catch (error) {
            toast.error('Erreur suppression');
        } finally {
            setLoading(false);
        }
    };

    // Comptage des examens
    const today = new Date().toISOString().split('T')[0];
    const totalExamens = examens.length;
    const examensPasses = examens.filter(e => {
        const dateExamen = e.dateDebut ? e.dateDebut.split('T')[0] : '';
        return dateExamen < today;
    }).length;
    const examensAVenir = totalExamens - examensPasses;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}> 
                        Planifiez et gérez les examens
                    </h1>
                    <p style={styles.subtitle}> normaux et de rattrapage</p>
                </div>
                <div style={styles.headerBtns}>
                    <button 
                        onClick={() => { 
                            if (showForm) {
                                handleCancel();
                            } else {
                                resetForm();
                                setShowForm(true);
                                setIsEditing(false);
                            }
                        }} 
                        style={styles.btn(showForm ? 'white' : C.navy, showForm ? C.navy : 'white')}
                    >
                        <FontAwesomeIcon icon={showForm ? faTimes : faPlus} />
                        {showForm ? 'Fermer le formulaire' : 'Ajouter un examen'}
                    </button>
                </div>
            </div>

            {/* Formulaire */}
            {showForm && (
                <div style={styles.formCard}>
                    <h3 style={styles.formTitle}>
                        <FontAwesomeIcon 
                            icon={isEditing ? faEdit : faPlus} 
                            style={{ color: C.success, marginRight: '8px' }} 
                        />
                        {isEditing ? 'Modifier un examen' : 'Ajouter un examen'}
                        {isEditing && <span style={styles.badge('#ff9800')}>ID : {editingId}</span>}
                    </h3>

                    {verificationConflits.conflits?.length > 0 && (
                        <div style={styles.conflitWarning}>
                            <div style={styles.conflitTitle}>
                                <FontAwesomeIcon icon={faExclamationTriangle} />
                                Conflits détectés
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
                            Vérification des disponibilités...
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={styles.formGrid}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    <FontAwesomeIcon icon={faCalendarAlt} style={{ marginRight: '4px' }} />
                                    Date de l'examen *
                                </label>
                                <input 
                                    type="date" 
                                    value={form.dateDebut} 
                                    onChange={e => setForm({ ...form, dateDebut: e.target.value })} 
                                    style={styles.input} 
                                    required 
                                />
                                <small style={{ color: C.muted, fontSize: '0.7rem', marginTop: '3px' }}>
                                    Sélectionnez la date de l'examen
                                </small>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    <FontAwesomeIcon icon={faClock} style={{ marginRight: '4px' }} />
                                    Heure de début *
                                </label>
                                <input 
                                    type="time" 
                                    value={form.heureDebut} 
                                    onChange={e => setForm({ ...form, heureDebut: e.target.value })} 
                                    style={styles.input} 
                                    required 
                                />
                                <small style={{ color: C.muted, fontSize: '0.7rem', marginTop: '3px' }}>
                                    Durée automatique : 2 heures
                                </small>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    <FontAwesomeIcon icon={faGraduationCap} style={{ marginRight: '4px' }} />
                                    Session *
                                </label>
                                <select 
                                    value={form.session} 
                                    onChange={e => setForm({ ...form, session: e.target.value })} 
                                    style={styles.select} 
                                    required
                                >
                                    <option value="Normale">Session Normale</option>
                                    <option value="Rattrapage">Session de Rattrapage</option>
                                </select>
                            </div>
                        </div>

                        <div style={styles.formGrid}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    <FontAwesomeIcon icon={faBook} style={{ marginRight: '4px' }} />
                                    Matière *
                                </label>
                                <select 
                                    value={form.matiereId} 
                                    onChange={e => setForm({ ...form, matiereId: e.target.value })} 
                                    style={styles.select} 
                                    required
                                >
                                    <option value="">-- Sélectionner une matière --</option>
                                    {matieres.map(m => (
                                        <option key={m.id} value={m.id}>{m.nom}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    <FontAwesomeIcon icon={faUsers} style={{ marginRight: '4px' }} />
                                    Groupe *
                                </label>
                                <select 
                                    value={form.groupeId} 
                                    onChange={e => setForm({ ...form, groupeId: e.target.value })} 
                                    style={styles.select} 
                                    required
                                >
                                    <option value="">-- Sélectionner un groupe --</option>
                                    {groupes.map(g => (
                                        <option key={g.id} value={g.id}>
                                            {g.filiere || 'INFORMATIQUE'} - {g.parcours || 'TRONC COMMUN'} - {g.niveau || 'L3'}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div style={styles.formGrid}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    <FontAwesomeIcon icon={faBuilding} style={{ marginRight: '4px' }} />
                                    Salle *
                                </label>
                                <select 
                                    value={form.salleId} 
                                    onChange={e => setForm({ ...form, salleId: e.target.value })} 
                                    style={styles.select} 
                                    required
                                >
                                    <option value="">-- Sélectionner une salle --</option>
                                    {salles.map(s => (
                                        <option key={s.id} value={s.id}>{s.nom}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    <FontAwesomeIcon icon={faChalkboardTeacher} style={{ marginRight: '4px' }} />
                                    Enseignant *
                                </label>
                                <select 
                                    value={form.enseignantId} 
                                    onChange={e => setForm({ ...form, enseignantId: e.target.value })} 
                                    style={styles.select} 
                                    required
                                >
                                    <option value="">-- Sélectionner un enseignant --</option>
                                    {enseignants.map(e => (
                                        <option key={e.id} value={e.id}>
                                            {e.titre || ''} {e.nomAppel || e.prenom || ''}
                                        </option>
                                    ))}
                                </select>
                                {form.enseignantId && (
                                    <small style={styles.selectedInfo}>
                                        ✓ {enseignants.find(e => String(e.id) === String(form.enseignantId))?.nomAppel || ''}
                                    </small>
                                )}
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading} 
                            style={styles.submitBtn}
                        >
                            {loading ? (
                                <><FontAwesomeIcon icon={faSpinner} spin /> Enregistrement...</>
                            ) : (
                                <><FontAwesomeIcon icon={faSave} /> {isEditing ? 'Modifier l\'examen' : 'Ajouter l\'examen'}</>
                            )}
                        </button>
                        
                        {isEditing && (
                            <button 
                                type="button" 
                                onClick={handleCancel} 
                                style={styles.cancelBtn}
                            >
                                <FontAwesomeIcon icon={faTimes} /> Annuler la modification
                            </button>
                        )}
                    </form>
                </div>
            )}

            {/* Barre de recherche et filtres */}
            <div style={styles.filterBar}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <FontAwesomeIcon icon={faFilter} style={{ color: C.muted }} />
                    <select 
                        value={selectedSession} 
                        onChange={e => setSelectedSession(e.target.value)}
                        style={styles.filterSelect}
                    >
                        <option value="Toutes">Toutes les sessions</option>
                        <option value="Normale">Session Normale</option>
                        <option value="Rattrapage">Session Rattrapage</option>
                    </select>
                </div>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <FontAwesomeIcon icon={faSearch} style={{ color: C.muted }} />
                    <input 
                        type="text" 
                        placeholder="Rechercher un examen par matière, salle, groupe, enseignant..." 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                        style={styles.searchInput} 
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <div 
                        style={styles.passedToggle}
                        onClick={() => setShowPassed(!showPassed)}
                    >
                        <input 
                            type="checkbox" 
                            checked={showPassed}
                            onChange={() => setShowPassed(!showPassed)}
                            style={{ cursor: 'pointer' }}
                        />
                        <span>Afficher les examens passés</span>
                    </div>
                    <div style={{ color: C.muted, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FontAwesomeIcon icon={faCalendarCheck} style={{ color: C.examen }} />
                        {filteredExamens.length} examen(s)
                        <span style={{ marginLeft: '8px', fontSize: '0.7rem' }}>
                            (Passés: {examensPasses} | À venir: {examensAVenir})
                        </span>
                    </div>
                </div>
            </div>

            {/* Liste des examens */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px' }}>
                    <FontAwesomeIcon icon={faSpinner} spin size="2x" />
                    <p>Chargement...</p>
                </div>
            ) : filteredExamens.length === 0 ? (
                <div style={styles.emptyState}>
                    <FontAwesomeIcon icon={faCalendarCheck} style={styles.emptyIcon} />
                    <h3 style={styles.emptyTitle}>
                        {showPassed ? 'Aucun examen trouvé' : 'Aucun examen à venir'}
                    </h3>
                    <p style={styles.emptyText}>
                        {searchTerm ? 'Aucun résultat pour votre recherche' : 
                         showPassed ? 'Aucun examen passé ou à venir' : 
                         'Ajoutez un examen via le formulaire ci-dessus'}
                    </p>
                    {!showPassed && examensPasses > 0 && (
                        <p style={{ color: C.muted, fontSize: '0.85rem', marginTop: '10px' }}>
                            {examensPasses} examen(s) passé(s) - Cochez "Afficher les examens passés" pour les voir
                        </p>
                    )}
                </div>
            ) : (
                <div style={styles.coursGrid}>
                    {filteredExamens.map((e, idx) => {
                        const today = new Date().toISOString().split('T')[0];
                        const dateExamen = e.dateDebut ? e.dateDebut.split('T')[0] : '';
                        const estPasse = dateExamen < today;
                        const color = e.session === 'Rattrapage' ? C.rattrapage : COLORS[idx % COLORS.length];
                        const estRattrapage = e.session === 'Rattrapage';
                        
                        return (
                            <div key={e.id} style={{ 
                                ...styles.coursCard, 
                                opacity: estPasse ? 0.6 : 1,
                                borderLeft: estRattrapage ? `4px solid ${C.rattrapage}` : 'none',
                                border: estPasse ? `1px solid #ccc` : `1px solid ${C.border}`
                            }}>
                                <div style={styles.cardHeader(color)}>
                                    <span style={{ fontWeight: '700' }}>
                                        <FontAwesomeIcon icon={faClock} style={{ marginRight: '6px' }} />
                                        {formatHeure(e.heureDebut)}
                                        <span style={{ marginLeft: '8px', fontSize: '0.7rem', background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '10px' }}>
                                            {new Date(e.dateDebut).toLocaleDateString('fr-FR')}
                                        </span>
                                        {estPasse && (
                                            <span style={{ marginLeft: '8px', fontSize: '0.65rem', background: '#ffc107', color: '#000', padding: '2px 8px', borderRadius: '10px', fontWeight: '700' }}>
                                                Passé
                                            </span>
                                        )}
                                    </span>
                                    <div>
                                        <button style={styles.actionBtn} onClick={() => handleEdit(e)} title="Modifier">
                                            <FontAwesomeIcon icon={faEdit} />
                                        </button>
                                        <button style={styles.actionBtn} onClick={() => handleDelete(e.id)} title="Supprimer">
                                            <FontAwesomeIcon icon={faTrash} />
                                        </button>
                                    </div>
                                </div>
                                <div style={styles.cardBody}>
                                    <h3 style={styles.coursTitle}>
                                        {e.matiereNom}
                                        <span style={{ ...styles.badge(C.examen), fontSize: '0.6rem' }}>
                                            Examen
                                        </span>
                                        {estPasse && (
                                            <span style={{ ...styles.badge('#ffc107'), fontSize: '0.6rem', color: '#000' }}>
                                                Passé
                                            </span>
                                        )}
                                    </h3>
                                    <div style={styles.infoItem}>
                                        <FontAwesomeIcon icon={faCalendarAlt} />
                                        Date : <strong style={styles.infoStrong}>{new Date(e.dateDebut).toLocaleDateString('fr-FR')}</strong>
                                    </div>
                                    <div style={styles.infoItem}>
                                        <FontAwesomeIcon icon={faGraduationCap} />
                                        Session : 
                                        <strong style={{
                                            ...styles.infoStrong,
                                            color: estRattrapage ? C.rattrapage : C.success
                                        }}>
                                            {estRattrapage ? 'Rattrapage' : 'Normale'}
                                        </strong>
                                    </div>
                                    <div style={styles.infoItem}>
                                        <FontAwesomeIcon icon={faBuilding} />
                                        Salle : <strong style={styles.infoStrong}>{e.salleNom}</strong>
                                    </div>
                                    <div style={styles.infoItem}>
                                        <FontAwesomeIcon icon={faUsers} />
                                        Groupe : <strong style={styles.infoStrong}>{e.groupeNom}</strong>
                                    </div>
                                    <div style={styles.infoItem}>
                                        <FontAwesomeIcon icon={faChalkboardTeacher} />
                                        Enseignant : <strong style={styles.infoStrong}>{e.enseignantNom}</strong>
                                    </div>
                                    {estRattrapage && (
                                        <div style={{ 
                                            marginTop: '12px', 
                                            background: 'rgba(255,107,107,0.1)', 
                                            padding: '8px 12px', 
                                            borderRadius: '8px',
                                            border: `1px solid ${C.rattrapage}`
                                        }}>
                                            <span style={{ fontSize: '0.7rem', color: C.rattrapage, fontWeight: '600' }}>
                                                <FontAwesomeIcon icon={faInfoCircle} /> Session de rattrapage
                                            </span>
                                        </div>
                                    )}
                                    {estPasse && (
                                        <div style={{ 
                                            marginTop: '12px', 
                                            background: 'rgba(255,193,7,0.1)', 
                                            padding: '8px 12px', 
                                            borderRadius: '8px',
                                            border: `1px solid #ffc107`
                                        }}>
                                            <span style={{ fontSize: '0.7rem', color: '#856404', fontWeight: '600' }}>
                                                <FontAwesomeIcon icon={faInfoCircle} /> Cet examen a déjà eu lieu
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default GererExamens;