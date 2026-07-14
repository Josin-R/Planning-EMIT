// pages/Etudiant/AvisExamens.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faCalendarAlt, faClock, faChalkboardTeacher, faUsers,
    faSpinner, faExclamationTriangle, faPrint, faDownload,
    faSchool, faGraduationCap, faUserGraduate, faSearch,
    faInfoCircle, faFileAlt, faUserCheck, faIdCard,
    faUser, faBook, faCalendarCheck, faFilter, faEye, faCheckCircle,
    faEyeSlash, faSyncAlt, faTimes, faExternalLinkAlt,
    faHome, faChevronLeft, faChevronRight, faUserTie,
    faDoorOpen, faMapMarkerAlt, faExclamationCircle, faBars,
    faCalendarDay
} from '@fortawesome/free-solid-svg-icons';
import api from '../../services/api';
import emploiService from '../../services/emploiService';
import toast from 'react-hot-toast';
import logo from '../../assets/images/logo-emit.png';

// ─── COULEURS EMIT UNIFIÉES ──────────────────────────────────────────────────
const COLORS = {
    primary: '#162449',
    secondary: '#6BA9E6',
    accent: '#1A3060',
    background: '#f5f7fa',
    white: '#ffffff',
    text: '#162449',
    textLight: '#7A9BBD',
    border: '#C8DFF0',
    goldLight: 'rgba(107,169,230,0.1)',
    success: '#22c55e',
    danger: '#ef4444',
    info: '#03a9f4',
    warning: '#ffc107',
    examen: '#DC3545',
    rattrapage: '#FF6B6B'
};

// ─── Utilitaires ─────────────────────────────────────────────────────────────
const getGroupeDisplayName = (groupe) => {
    if (!groupe) return '';
    const filiere = groupe.filiere || 'INFORMATIQUE';
    const parcours = groupe.parcours || 'TRONC COMMUN';
    const niveau = groupe.niveau || 'L3';
    return `${filiere} - ${parcours} - ${niveau}`;
};

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
        const d = new Date(dateStr + 'T12:00:00');
        if (isNaN(d.getTime())) return '';
        const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
        const mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
            'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
        return `${jours[d.getDay()]} ${d.getDate()} ${mois[d.getMonth()]} ${d.getFullYear()}`;
    } catch {
        return '';
    }
};

const formatDateShort = (dateStr) => {
    if (!dateStr) return '';
    try {
        const d = new Date(dateStr + 'T12:00:00');
        if (isNaN(d.getTime())) return '';
        const mois = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOÛ', 'SEP', 'OCT', 'NOV', 'DÉC'];
        return `${String(d.getDate()).padStart(2, '0')} ${mois[d.getMonth()]}`;
    } catch {
        return '';
    }
};

const formatHeure = (timeStr) => {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    return `${parseInt(parts[0])}h${parts[1]}`;
};

const getColor = (id) => {
    const colors = [COLORS.secondary, '#4CAF50', '#FF9800', '#9C27B0', '#00BCD4', '#E91E63', '#8BC34A', '#FF5722'];
    return colors[(id || 0) % colors.length];
};

// ─── DONNÉES DE DÉMONSTRATION ─────────────────────────────────────────────
const DEMO_EXAMENS = [
    {
        id: 1,
        dateDebut: '2026-07-10',
        heureDebut: '09:00',
        matiereNom: 'COE',
        enseignantNom: 'Dr Raojery',
        salleNom: 'B303',
        session: 'Rattrapage',
        groupeNom: 'Informatique - L3 - DA21',
        groupeId: 3
    },
    {
        id: 2,
        dateDebut: '2026-07-20',
        heureDebut: '14:00',
        matiereNom: 'Algèbre',
        enseignantNom: 'Mr Fanomezana',
        salleNom: 'B203',
        session: 'Normale',
        groupeNom: 'Informatique - L3 - DA21',
        groupeId: 3
    }
];

const DEMO_GROUPES = [
    { id: 1, filiere: 'INFORMATIQUE', niveau: 'L1', parcours: 'DA2I' },
    { id: 2, filiere: 'INFORMATIQUE', niveau: 'L2', parcours: 'DA2I' },
    { id: 3, filiere: 'INFORMATIQUE', niveau: 'L3', parcours: 'DA2I' },
    { id: 4, filiere: 'INFORMATIQUE', niveau: 'L3', parcours: 'GL' },
    { id: 5, filiere: 'INFORMATIQUE', niveau: 'L1', parcours: 'TRONC COMMUN' },
    { id: 6, filiere: 'INFORMATIQUE', niveau: 'L2', parcours: 'TRONC COMMUN' },
    { id: 7, filiere: 'INFORMATIQUE', niveau: 'M1', parcours: 'IGTI' },
    { id: 8, filiere: 'INFORMATIQUE', niveau: 'M1', parcours: 'M2I' },
    { id: 9, filiere: 'INFORMATIQUE', niveau: 'M1', parcours: 'SIGD' },
    { id: 10, filiere: 'INFORMATIQUE', niveau: 'M1', parcours: 'SDIA' },
    { id: 11, filiere: 'INFORMATIQUE', niveau: 'M2', parcours: 'IGTI' },
    { id: 12, filiere: 'INFORMATIQUE', niveau: 'M2', parcours: 'M2I' },
    { id: 13, filiere: 'INFORMATIQUE', niveau: 'M2', parcours: 'SIGD' },
    { id: 14, filiere: 'INFORMATIQUE', niveau: 'M2', parcours: 'SDIA' },
];

// ─── FONCTION PRINCIPALE ──────────────────────────────────────────────────
const AvisExamens = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const today = new Date().toISOString().split('T')[0];
    
    const navigationState = location.state || {};
    const initialGroupeId = navigationState.selectedGroupeId || '';
    const initialGroupe = navigationState.selectedGroupe || null;
    
    const [examens, setExamens] = useState([]);
    const [filteredExamens, setFilteredExamens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSession, setSelectedSession] = useState('Toutes');
    const [showPassed, setShowPassed] = useState(false);
    const [selectedGroupe, setSelectedGroupe] = useState(initialGroupe);
    const [groupes, setGroupes] = useState([]);
    const [selectedGroupeId, setSelectedGroupeId] = useState(initialGroupeId);
    const [refreshing, setRefreshing] = useState(false);
    const [hoveredId, setHoveredId] = useState(null);
    const [isMobile, setIsMobile] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    
    // ─── État pour le chef de scolarité ────────────────────────────────────
    const [chefScolarite, setChefScolarite] = useState({
        nom: 'RAFANOMEZANTSOA Herindrainy Elie Samuel'
    });
    const [loadingChef, setLoadingChef] = useState(true);

    // ─── Détection responsive ──────────────────────────────────────────────
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Ferme le menu mobile si on repasse en desktop
    useEffect(() => {
        if (!isMobile) setMobileMenuOpen(false);
    }, [isMobile]);

    // ─── Chargement du chef de scolarité ──────────────────────────────────
    const loadChefScolarite = useCallback(async () => {
        setLoadingChef(true);
        try {
            const response = await api.get('/Utilisateur/chef-scolarite');
            if (response.data && response.data.success) {
                const chef = response.data.data;
                if (chef && chef.nom && chef.prenom) {
                    setChefScolarite({
                        nom: `${chef.nom} ${chef.prenom}`
                    });
                } else if (chef && chef.Nom && chef.Prenom) {
                    setChefScolarite({
                        nom: `${chef.Nom} ${chef.Prenom}`
                    });
                }
            }
        } catch (error) {
            console.error('Erreur chargement chef scolarité:', error);
            setChefScolarite({
                nom: 'RAFANOMEZANTSOA Herindrainy Elie Samuel'
            });
        } finally {
            setLoadingChef(false);
        }
    }, []);

    // ─── Chargement des données ─────────────────────────────────────────────
    const loadGroupes = useCallback(async () => {
        try {
            const response = await api.get('/Groupe');
            if (response.data && response.data.success) {
                const groupesData = response.data.data || [];
                const groupesMap = new Map();
                for (const groupe of groupesData) {
                    if (groupe.id && !groupesMap.has(groupe.id)) {
                        groupesMap.set(groupe.id, groupe);
                    }
                }
                const groupesUniques = Array.from(groupesMap.values());
                groupesUniques.sort((a, b) => {
                    const filiereA = (a.filiere || '').toLowerCase();
                    const filiereB = (b.filiere || '').toLowerCase();
                    if (filiereA !== filiereB) return filiereA.localeCompare(filiereB);
                    const niveauOrder = { 'L1': 1, 'L2': 2, 'L3': 3, 'M1': 4, 'M2': 5 };
                    const niveauA = niveauOrder[a.niveau] || 99;
                    const niveauB = niveauOrder[b.niveau] || 99;
                    if (niveauA !== niveauB) return niveauA - niveauB;
                    const parcoursA = (a.parcours || '');
                    const parcoursB = (b.parcours || '');
                    return parcoursA.localeCompare(parcoursB);
                });
                setGroupes(groupesUniques);
                
                if (initialGroupeId) {
                    const groupe = groupesUniques.find(g => g.id === parseInt(initialGroupeId));
                    if (groupe) {
                        setSelectedGroupe(groupe);
                        setSelectedGroupeId(initialGroupeId);
                    }
                }
            }
        } catch (error) {
            console.error('Erreur chargement groupes:', error);
            setGroupes(DEMO_GROUPES);
        }
    }, [initialGroupeId]);

    const loadExamens = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await emploiService.getExamens();
            if (result.success && result.data && result.data.length > 0) {
                // ⭐ Regrouper les examens par matière/date/heure pour afficher toutes les salles
                const groupedExamens = groupExamensBySalle(result.data);
                setExamens(groupedExamens);
                setFilteredExamens(groupedExamens);
            } else {
                console.log('Utilisation des données de démonstration pour les examens');
                const groupedDemo = groupExamensBySalle(DEMO_EXAMENS);
                setExamens(groupedDemo);
                setFilteredExamens(groupedDemo);
            }
        } catch (err) {
            console.error('Erreur chargement examens:', err);
            const groupedDemo = groupExamensBySalle(DEMO_EXAMENS);
            setExamens(groupedDemo);
            setFilteredExamens(groupedDemo);
        } finally {
            setLoading(false);
        }
    }, []);

    // ─── Fonction pour regrouper les examens par matière/date/heure ────────
    const groupExamensBySalle = (data) => {
        const grouped = {};
        (data || []).forEach(e => {
            // Créer une clé unique basée sur matière + date + heure + groupe + session
            const key = `${e.matiereId || e.matiereNom}_${e.dateDebut}_${e.heureDebut}_${e.groupeId || e.groupeNom}_${e.session || 'Normale'}`;
            if (!grouped[key]) {
                grouped[key] = {
                    ...e,
                    salles: e.salleNom ? [{ nom: e.salleNom, id: e.salleId }] : [],
                    sallesIds: e.salleId ? [e.salleId] : []
                };
            } else {
                // Ajouter la salle si elle n'existe pas déjà
                const salleExiste = grouped[key].salles.some(s => s.nom === e.salleNom);
                if (!salleExiste && e.salleNom) {
                    grouped[key].salles.push({ nom: e.salleNom, id: e.salleId });
                    grouped[key].sallesIds.push(e.salleId);
                }
                // Conserver l'ID le plus récent si plusieurs entrées
                grouped[key].id = e.id;
            }
        });
        return Object.values(grouped);
    };

    useEffect(() => {
        loadGroupes();
        loadExamens();
        loadChefScolarite();
    }, [loadGroupes, loadExamens, loadChefScolarite]);

    // ─── FILTRE PRINCIPAL ──────────────────────────────────────────────────
    useEffect(() => {
        filterExamens();
    }, [examens, searchTerm, selectedSession, showPassed, selectedGroupeId]);

    const filterExamens = () => {
        let filtered = [...examens];
        const today = new Date().toISOString().split('T')[0];

        if (selectedGroupeId) {
            const groupeIdNum = parseInt(selectedGroupeId);
            filtered = filtered.filter(e => {
                const eGroupeId = e.groupeId ? parseInt(e.groupeId) : null;
                const eGroupe = e.groupe ? e.groupe.id : null;
                const eGroupeId2 = e.groupe?.id ? parseInt(e.groupe.id) : null;
                return eGroupeId === groupeIdNum || 
                       eGroupe === groupeIdNum || 
                       eGroupeId2 === groupeIdNum;
            });
        }

        if (!showPassed) {
            filtered = filtered.filter(e => {
                const dateExamen = e.dateDebut ? e.dateDebut.split('T')[0] : '';
                return dateExamen >= today;
            });
        }

        if (selectedSession !== 'Toutes') {
            filtered = filtered.filter(e => e.session === selectedSession);
        }

        if (searchTerm) {
            const t = searchTerm.toLowerCase();
            filtered = filtered.filter(e =>
                (e.matiereNom?.toLowerCase() || '').includes(t) ||
                (e.enseignantNom?.toLowerCase() || '').includes(t) ||
                (e.salles?.some(s => s.nom.toLowerCase().includes(t)) || false) ||
                (e.groupeNom?.toLowerCase() || '').includes(t)
            );
        }

        filtered.sort((a, b) => {
            const dateA = a.dateDebut || '';
            const dateB = b.dateDebut || '';
            return dateA.localeCompare(dateB);
        });

        setFilteredExamens(filtered);
    };

    // ─── Handlers ────────────────────────────────────────────────────────────
    const handleGroupeChange = (e) => {
        const groupeId = e.target.value;
        setSelectedGroupeId(groupeId);
        if (groupeId) {
            const groupe = groupes.find(g => g.id === parseInt(groupeId));
            setSelectedGroupe(groupe);
        } else {
            setSelectedGroupe(null);
        }
    };

    const handleImprimer = () => {
        window.print();
    };

    const handleExporter = () => {
        const headers = ['Date', 'Heure', 'Matière', 'Enseignant', 'Salle(s)', 'Session', 'Groupe'];
        const rows = filteredExamens.map(e => [
            formatDate(e.dateDebut),
            formatHeure(e.heureDebut),
            e.matiereNom || '',
            e.enseignantNom || '',
            e.salles?.map(s => s.nom).join(', ') || e.salleNom || '',
            e.session || 'Normale',
            e.groupeNom || ''
        ]);
        
        const csvContent = [headers, ...rows].map(row => row.join(';')).join('\n');
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `examens_emit_${today}.csv`;
        link.click();
        toast.success('Exportation terminée');
    };

    const refreshData = async () => {
        setRefreshing(true);
        await Promise.all([loadExamens(), loadChefScolarite()]);
        setRefreshing(false);
        toast.success('Données actualisées');
    };

    const goToEmploiDuTemps = () => {
        setMobileMenuOpen(false);
        navigate('/etudiant/edt', { 
            state: { 
                selectedGroupeId: selectedGroupeId,
                selectedGroupe: selectedGroupe 
            } 
        });
    };

    // ─── Statistiques ────────────────────────────────────────────────────────
    const stats = {
        total: examens.length,
        passes: examens.filter(e => {
            const dateExamen = e.dateDebut ? e.dateDebut.split('T')[0] : '';
            return dateExamen < today;
        }).length,
        aVenir: examens.filter(e => {
            const dateExamen = e.dateDebut ? e.dateDebut.split('T')[0] : '';
            return dateExamen >= today;
        }).length,
        normale: examens.filter(e => e.session === 'Normale').length,
        rattrapage: examens.filter(e => e.session === 'Rattrapage').length
    };

    // ─── Rendu des salles ────────────────────────────────────────────────────
    const renderSalles = (exam) => {
        if (exam.salles && exam.salles.length > 0) {
            return (
                <div style={styles.salleContainer}>
                    {exam.salles.map((salle, idx) => (
                        <span key={idx} style={styles.sallePill}>
                            <FontAwesomeIcon icon={faDoorOpen} style={styles.salleIcon} />
                            {salle.nom}
                        </span>
                    ))}
                </div>
            );
        }
        // Fallback: utiliser salleNom simple
        if (exam.salleNom) {
            return (
                <div style={styles.salleContainer}>
                    <span style={styles.sallePill}>
                        <FontAwesomeIcon icon={faDoorOpen} style={styles.salleIcon} />
                        {exam.salleNom}
                    </span>
                </div>
            );
        }
        return <span style={{ color: COLORS.textLight, fontSize: '0.7rem' }}>—</span>;
    };

    // ─── Vue mobile: cartes ────────────────────────────────────────────────
    const renderMobileView = () => {
        return (
            <div style={styles.mobileContainer}>
                {/* En-tête mobile */}
                <div style={styles.mobileHeader}>
                    <div style={styles.mobileHeaderTitle}>AVIS AUX ÉTUDIANTS</div>
                    <div style={styles.mobileHeaderAnnee}>ANNÉE UNIVERSITAIRE 2025 - 2026</div>
                    {selectedGroupe && (
                        <div style={styles.mobileGroupeInfo}>
                            <span>{selectedGroupe.filiere || 'INFORMATIQUE'}</span>
                            <span style={styles.mobileGroupeDot}>•</span>
                            <span>{selectedGroupe.parcours || 'TRONC COMMUN'}</span>
                            <span style={styles.mobileGroupeDot}>•</span>
                            <span>{selectedGroupe.niveau || 'L3'}</span>
                        </div>
                    )}
                    <div style={styles.mobileHeaderMeta}>
                        <FontAwesomeIcon icon={faInfoCircle} style={{ color: COLORS.secondary, marginRight: '4px' }} />
                        <span>{filteredExamens.length} examen{filteredExamens.length > 1 ? 's' : ''}</span>
                        <span style={{ color: COLORS.textLight, marginLeft: '6px' }}>
                            (N: {filteredExamens.filter(e => e.session === 'Normale').length} | 
                            R: {filteredExamens.filter(e => e.session === 'Rattrapage').length})
                        </span>
                    </div>
                </div>

                {/* Cartes des examens */}
                {filteredExamens.map((e, idx) => {
                    const dateExamen = e.dateDebut ? e.dateDebut.split('T')[0] : '';
                    const estPasse = dateExamen < today;
                    const estRattrapage = e.session === 'Rattrapage';
                    const color = estRattrapage ? COLORS.rattrapage : getColor(e.matiereId || e.id || idx);
                    const hasMultipleSalles = e.salles && e.salles.length > 1;
                    
                    return (
                        <div key={e.id || idx} style={styles.mobileCard(estPasse)}>
                            <div style={styles.mobileCardHeader(estRattrapage)}>
                                <div style={styles.mobileCardDate}>
                                    <span style={styles.mobileCardDay}>
                                        <FontAwesomeIcon icon={faCalendarDay} style={{ marginRight: '4px', fontSize: '0.7rem' }} />
                                        {formatDateShort(e.dateDebut)}
                                    </span>
                                    <span style={styles.mobileCardTime}>
                                        <FontAwesomeIcon icon={faClock} style={{ fontSize: '0.65rem', marginRight: '3px' }} />
                                        {formatHeure(e.heureDebut)}
                                    </span>
                                </div>
                                <div style={styles.mobileCardBadge(estRattrapage)}>
                                    {estRattrapage ? 'Rattrapage' : 'Normale'}
                                </div>
                            </div>
                            <div style={styles.mobileCardBody}>
                                <div style={styles.mobileCardMatiere(estRattrapage)}>
                                    {e.matiereNom || '—'}
                                    {hasMultipleSalles && (
                                        <span style={styles.mobileCardMultiSalle}>
                                            ({e.salles.length} salles)
                                        </span>
                                    )}
                                </div>
                                <div style={styles.mobileCardDetail}>
                                    <FontAwesomeIcon icon={faChalkboardTeacher} style={{ color: COLORS.textLight, fontSize: '0.7rem', width: '16px' }} />
                                    <span>{e.enseignantNom || 'Non assigné'}</span>
                                </div>
                                <div style={styles.mobileCardDetail}>
                                    <FontAwesomeIcon icon={faDoorOpen} style={{ color: COLORS.textLight, fontSize: '0.7rem', width: '16px' }} />
                                    <span>Salle(s) : </span>
                                    <div style={styles.mobileSalleList}>
                                        {e.salles && e.salles.length > 0 ? (
                                            e.salles.map((s, si) => (
                                                <span key={si} style={styles.mobileSallePill}>
                                                    {s.nom}
                                                </span>
                                            ))
                                        ) : (
                                            <span>{e.salleNom || '—'}</span>
                                        )}
                                    </div>
                                </div>
                                <div style={styles.mobileCardDetail}>
                                    <FontAwesomeIcon icon={faUsers} style={{ color: COLORS.textLight, fontSize: '0.7rem', width: '16px' }} />
                                    <span>{e.groupeNom || '—'}</span>
                                </div>
                                {estPasse && (
                                    <div style={styles.mobileCardPassed}>
                                        <FontAwesomeIcon icon={faCheckCircle} /> Passé
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    // ─── RENDU ──────────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div style={styles.page}>
                <div style={styles.center}>
                    <FontAwesomeIcon icon={faSpinner} spin style={{ fontSize: '2.5rem', color: COLORS.secondary }} />
                    <p style={{ color: COLORS.textLight, marginTop: '16px' }}>Chargement des examens...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={styles.page}>
                <div style={styles.center}>
                    <FontAwesomeIcon icon={faExclamationTriangle} style={{ fontSize: '2.5rem', color: '#e63946', marginBottom: '16px' }} />
                    <p style={{ color: COLORS.textLight }}>{error}</p>
                    <button style={styles.retryBtn} onClick={refreshData}>Réessayer</button>
                </div>
            </div>
        );
    }

    return (
        <div
            style={{
                ...styles.page,
                paddingTop: isMobile ? '66px' : '112px',
                paddingBottom: isMobile ? '58px' : '72px',
            }}
            className="edt-page"
        >
            <style>
                {`
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
                    * { box-sizing: border-box; }

                    @media print {
                        .no-print { display: none !important; }
                        body { background: white !important; margin: 0; padding: 0; }
                    }

                    ::-webkit-scrollbar { width: 6px; height: 6px; }
                    ::-webkit-scrollbar-track { background: #e2e8f0; }
                    ::-webkit-scrollbar-thumb { background: ${COLORS.secondary}; border-radius: 3px; }

                    .btn-hover:hover {
                        transform: translateY(-2px);
                        box-shadow: 0 6px 16px rgba(22,36,73,0.2) !important;
                    }
                    .card-hover:hover {
                        transform: translateY(-3px);
                        box-shadow: 0 8px 30px rgba(22,36,73,0.12) !important;
                    }

                    /* ─── Navigation et footer fixés ─── */
                    .edt-navbar {
                        position: fixed;
                        top: 0;
                        left: 0;
                        right: 0;
                        z-index: 1000;
                        border-radius: 0 !important;
                        margin-bottom: 0 !important;
                    }
                    .edt-footer {
                        position: fixed;
                        bottom: 0;
                        left: 0;
                        right: 0;
                        z-index: 1000;
                        border-radius: 0 !important;
                        margin-top: 0 !important;
                    }
                    .edt-mobile-menu {
                        position: fixed;
                        left: 0;
                        right: 0;
                        z-index: 999;
                        animation: edtSlideDown 0.18s ease-out;
                    }
                    @keyframes edtSlideDown {
                        from { opacity: 0; transform: translateY(-8px); }
                        to { opacity: 1; transform: translateY(0); }
                    }

                    /* ─── Responsive: tablette ─── */
                    @media (max-width: 1024px) {
                        .edt-topbar { flex-direction: column !important; align-items: stretch !important; }
                        .edt-selection-section { max-width: 100% !important; }
                        .edt-selection-select { min-width: 100% !important; max-width: 100% !important; }
                        .edt-search-section-right { max-width: 100% !important; min-width: 100% !important; margin-left: 0 !important; }
                    }

                    /* ─── Responsive: mobile ─── */
                    @media (max-width: 768px) {
                        .edt-page { padding-left: 10px !important; padding-right: 10px !important; }
                        .edt-navbar { padding: 10px 14px !important; }
                        .edt-logo-title { font-size: 1.3rem !important; }
                        .edt-logo-subtitle { display: none !important; }
                        .edt-logo-image { width: 42px !important; max-height: 38px !important; }

                        .edt-topbar { padding: 12px 14px !important; gap: 10px !important; }
                        .edt-topbar-row { flex-direction: column !important; align-items: stretch !important; gap: 10px !important; }
                        .edt-selection-section { width: 100% !important; flex-wrap: wrap !important; }
                        .edt-selection-select { min-width: 100% !important; max-width: 100% !important; font-size: 1rem !important; padding: 10px 12px !important; }
                        .edt-search-section-right { width: 100% !important; max-width: 100% !important; min-width: 100% !important; margin-left: 0 !important; }

                        .edt-filter-bar { padding: 10px 14px !important; flex-direction: column !important; align-items: stretch !important; }
                        .edt-filter-group { justify-content: center !important; flex-wrap: wrap !important; }
                        .edt-filter-info { justify-content: center !important; flex-wrap: wrap !important; text-align: center !important; font-size: 0.85rem !important; }

                        .edt-footer { font-size: 0.72rem !important; padding: 8px 12px !important; }
                        .edt-footer .footer-full-text { display: none !important; }
                        .edt-footer .footer-short-text { display: inline !important; }

                        .edt-legend { gap: 8px !important; padding: 6px 0 !important; }
                        .edt-legend-label { font-size: 0.8rem !important; }
                    }

                    .footer-short-text { display: none; }

                    /* ─── Responsive: très petit mobile ─── */
                    @media (max-width: 480px) {
                        .edt-navbar { padding: 8px 12px !important; }
                        .edt-logo-title { font-size: 1.1rem !important; letter-spacing: 1px !important; }
                        .edt-logo-image { width: 36px !important; max-height: 32px !important; }

                        .edt-topbar { padding: 10px 10px !important; }
                        .edt-selection-select { font-size: 0.95rem !important; }

                        .edt-filter-btn { font-size: 0.75rem !important; padding: 8px 12px !important; }
                        .edt-nav-btn-small { padding: 8px 10px !important; }

                        .edt-footer { font-size: 0.68rem !important; }
                    }

                    @media print {
                        .no-print { display: none !important; }
                        body { background: white !important; margin: 0; padding: 0; }
                        .edt-page { padding: 0 !important; }
                        .edt-navbar { background: white !important; border-bottom: 2px solid #162449 !important; }
                        .edt-logo-title { color: #162449 !important; }
                        .edt-print-btn { display: none !important; }
                        .edt-topbar { display: none !important; }
                        .edt-filter-bar { display: none !important; }
                        .edt-footer { display: none !important; }
                        th { background: #162449 !important; color: white !important; }
                        td { border: 1px solid #ddd !important; }
                    }
                `}
            </style>

            {/* ─── BARRE DE NAVIGATION FIXE ─── */}
            <div style={styles.navbar} className="no-print edt-navbar">
                <div style={styles.navLeft}>
                    <div style={styles.logoSection}>
                        <div style={styles.logoWrapper}>
                            <img
                                src={logo}
                                alt="EMIT Logo"
                                style={styles.logoImage}
                                className="edt-logo-image"
                            />
                        </div>
                        <div style={styles.logoTextSection}>
                            <div style={styles.logoTitle} className="edt-logo-title">EMIT</div>
                            <div style={styles.logoSubtitle} className="edt-logo-subtitle">ÉCOLE DE MANAGEMENT ET D'INNOVATION TECHNOLOGIQUE</div>
                        </div>
                    </div>
                </div>

                {!isMobile ? (
                    /* ─── Desktop : boutons visibles directement ─── */
                    <div style={styles.headerActions}>
                        <button style={styles.printBtn} onClick={handleImprimer} className="btn-hover">
                            <FontAwesomeIcon icon={faPrint} style={{ marginRight: '6px' }} /> Imprimer
                        </button>
                        <button style={styles.printBtn} onClick={handleExporter} className="btn-hover">
                            <FontAwesomeIcon icon={faDownload} style={{ marginRight: '6px' }} /> Exporter
                        </button>
                        <button style={styles.printBtn} onClick={refreshData} disabled={refreshing} className="btn-hover">
                            <FontAwesomeIcon icon={faSyncAlt} spin={refreshing} style={{ marginRight: '6px' }} /> Actualiser
                        </button>
                        <button 
                            style={{ 
                                ...styles.printBtn, 
                                background: 'rgba(107,169,230,0.25)',
                                border: '1px solid rgba(107,169,230,0.4)',
                            }} 
                            onClick={goToEmploiDuTemps}
                            className="btn-hover"
                        >
                            <FontAwesomeIcon icon={faHome} style={{ marginRight: '6px' }} /> 
                            Emploi du temps
                        </button>
                    </div>
                ) : (
                    /* ─── Mobile : bouton hamburger ─── */
                    <button
                        onClick={() => setMobileMenuOpen(o => !o)}
                        style={styles.hamburgerBtn}
                        aria-label="Menu"
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={mobileMenuOpen ? faTimes : faBars} />
                    </button>
                )}
            </div>

            {/* ─── Menu déroulant mobile ─── */}
            {isMobile && mobileMenuOpen && (
                <div style={styles.mobileMenuPanel} className="no-print edt-mobile-menu">
                    <div style={styles.mobileMenuTitle}>
                        <FontAwesomeIcon icon={faCalendarAlt} style={{ marginRight: '8px' }} />
                        Avis aux étudiants
                        {selectedGroupe && (
                            <span style={styles.mobileMenuTitleGroupe}>
                                {' '}({getGroupeDisplayName(selectedGroupe)})
                            </span>
                        )}
                    </div>

                    <button
                        style={styles.mobileMenuBtn}
                        onClick={() => { handleImprimer(); setMobileMenuOpen(false); }}
                    >
                        <FontAwesomeIcon icon={faPrint} /> Imprimer
                    </button>

                    <button
                        style={styles.mobileMenuBtn}
                        onClick={() => { handleExporter(); setMobileMenuOpen(false); }}
                    >
                        <FontAwesomeIcon icon={faDownload} /> Exporter
                    </button>

                    <button
                        style={styles.mobileMenuBtn}
                        onClick={() => { refreshData(); setMobileMenuOpen(false); }}
                        disabled={refreshing}
                    >
                        <FontAwesomeIcon icon={faSyncAlt} spin={refreshing} /> Actualiser
                    </button>

                    <button
                        style={{
                            ...styles.mobileMenuBtn,
                            background: '#6BA9E6',
                            color: '#fff',
                            border: 'none',
                        }}
                        onClick={goToEmploiDuTemps}
                    >
                        <FontAwesomeIcon icon={faHome} /> Emploi du temps
                    </button>
                </div>
            )}

            {/* ─── BARRE SUPÉRIEURE : Groupe à gauche, Recherche à droite ─── */}
            <div style={styles.topBar} className="no-print edt-topbar">
                <div style={styles.topBarRow} className="edt-topbar-row">
                    {/* Sélecteur de groupe - À gauche */}
                    <div style={styles.selectionSection} className="edt-selection-section">
                        <FontAwesomeIcon icon={faUsers} style={{ color: COLORS.secondary, fontSize: '1rem' }} />
                        <span style={styles.selectionLabel} className="edt-selection-label">Groupe :</span>
                        <select
                            style={styles.selectionSelect}
                            className="edt-selection-select"
                            value={selectedGroupeId}
                            onChange={handleGroupeChange}
                        >
                            <option value="">-- Tous les groupes --</option>
                            {groupes.map(g => (
                                <option key={g.id} value={g.id}>
                                    {getGroupeDisplayName(g)}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Barre de recherche - À droite */}
                    <div style={styles.searchSectionRight} className="edt-search-section-right">
                        <div style={styles.searchWrapper}>
                            <FontAwesomeIcon icon={faSearch} style={styles.searchIconLeft} />
                            <input
                                type="text"
                                placeholder="Rechercher un examen..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                style={styles.searchInput}
                            />
                            {searchTerm && (
                                <FontAwesomeIcon 
                                    icon={faTimes} 
                                    style={styles.clearIcon}
                                    onClick={() => setSearchTerm('')}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── FILTRES ─── */}
            <div style={styles.filterBar} className="no-print edt-filter-bar">
                <div style={styles.filterGroup} className="edt-filter-group">
                    <select 
                        value={selectedSession} 
                        onChange={e => setSelectedSession(e.target.value)}
                        style={styles.filterSelect}
                        className="edt-filter-select"
                    >
                        <option value="Toutes">Toutes</option>
                        <option value="Normale">Normale</option>
                        <option value="Rattrapage">Rattrapage</option>
                    </select>

                    <label style={styles.filterCheckbox}>
                        <input
                            type="checkbox"
                            checked={showPassed}
                            onChange={() => setShowPassed(!showPassed)}
                            style={{ marginRight: '4px' }}
                        />
                        <FontAwesomeIcon icon={showPassed ? faEye : faEyeSlash} style={{ fontSize: '0.85rem' }} />
                        Afficher les passés
                    </label>
                </div>
                <div style={styles.filterInfo} className="edt-filter-info">
                    <FontAwesomeIcon icon={faInfoCircle} style={{ color: COLORS.secondary }} />
                    <span>{filteredExamens.length} examen{filteredExamens.length > 1 ? 's' : ''}</span>
                    <span style={styles.totalCours}>
                        (N: {filteredExamens.filter(e => e.session === 'Normale').length} | 
                        R: {filteredExamens.filter(e => e.session === 'Rattrapage').length})
                    </span>
                    {selectedGroupe && (
                        <span style={{ color: COLORS.primary, fontWeight: '600', marginLeft: '4px' }}>
                            - {getGroupeDisplayName(selectedGroupe)}
                        </span>
                    )}
                </div>
            </div>

            {/* ─── CORPS PRINCIPAL ─── */}
            <div style={styles.body}>
                {filteredExamens.length === 0 ? (
                    <div style={styles.center}>
                        <FontAwesomeIcon icon={faCalendarCheck} style={{ fontSize: '3rem', color: COLORS.secondary, opacity: 0.3, marginBottom: '16px' }} />
                        <h3 style={{ color: COLORS.primary, fontSize: '1.1rem', fontWeight: '700', marginBottom: '8px' }}>
                            {selectedGroupe ? 'Aucun examen' : 
                             showPassed ? 'Aucun examen trouvé' : 
                             'Aucun examen à venir'}
                        </h3>
                        <p style={{ color: COLORS.textLight, fontSize: '0.9rem' }}>
                            {searchTerm ? 'Aucun résultat' :
                             selectedGroupe ? `Aucun examen pour ${getGroupeDisplayName(selectedGroupe)}` :
                             showPassed ? 'Aucun examen trouvé' :
                             'Aucun examen planifié pour le moment'}
                        </p>
                        {selectedGroupe && !showPassed && stats.passes > 0 && (
                            <p style={{ color: COLORS.textLight, fontSize: '0.85rem', marginTop: '8px' }}>
                                {stats.passes} examen(s) passé(s) - Cochez "Passés" pour les voir
                            </p>
                        )}
                        {selectedGroupe && (
                            <button 
                                style={styles.retryBtn}
                                onClick={() => {
                                    setSelectedGroupeId('');
                                    setSelectedGroupe(null);
                                    navigate('/etudiant/examens', { replace: true });
                                }}
                            >
                                Voir tous les examens
                            </button>
                        )}
                    </div>
                ) : (
                    isMobile ? renderMobileView() : (
                        /* ─── Vue desktop: tableau ─── */
                        <div style={styles.tableWrap}>
                            <table style={styles.table}>
                                <thead>
                                    <tr style={styles.uniHeaderCompact}>
                                        <td colSpan={7} style={styles.uniHeaderCompact}>
                                            <div style={styles.uniRowCompact}>
                                                <div style={styles.uniCenterCompact}>
                                                    <span style={styles.uniTitleCompact}>AVIS AUX ÉTUDIANTS</span>
                                                    <span style={styles.uniAnneeCompact}>ANNÉE UNIVERSITAIRE 2025 - 2026</span>
                                                    {selectedGroupe && (
                                                        <span style={{ fontSize: '0.8rem', color: COLORS.primary, fontWeight: '600' }}>
                                                            {getGroupeDisplayName(selectedGroupe)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                    <tr>
                                        <th style={styles.th}>DATE</th>
                                        <th style={styles.th}>HEURE</th>
                                        <th style={styles.th}>MATIÈRE</th>
                                        <th style={styles.th}>ENSEIGNANT</th>
                                        <th style={styles.th}>SALLE(S)</th>
                                        <th style={styles.th}>SESSION</th>
                                        <th style={styles.th}>GROUPE</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredExamens.map((e, idx) => {
                                        const dateExamen = e.dateDebut ? e.dateDebut.split('T')[0] : '';
                                        const estPasse = dateExamen < today;
                                        const estRattrapage = e.session === 'Rattrapage';
                                        const isHov = hoveredId === (e.id || idx);
                                        const hasMultipleSalles = e.salles && e.salles.length > 1;

                                        return (
                                            <tr 
                                                key={e.id || idx} 
                                                style={styles.tr(estPasse, estRattrapage)}
                                                onMouseEnter={() => setHoveredId(e.id || idx)}
                                                onMouseLeave={() => setHoveredId(null)}
                                            >
                                                <td style={styles.td(estPasse)}>
                                                    <div style={styles.tdDate}>
                                                        {formatDate(e.dateDebut)}
                                                        {estPasse && <span style={styles.badgePassed}>✓</span>}
                                                    </div>
                                                </td>
                                                <td style={styles.td(estPasse)}>
                                                    <div style={styles.tdHeure}>
                                                        <FontAwesomeIcon icon={faClock} style={{ fontSize: '0.6rem', color: COLORS.textLight }} />
                                                        {formatHeure(e.heureDebut)}
                                                    </div>
                                                </td>
                                                <td style={{ ...styles.td(estPasse), fontWeight: '600', color: estRattrapage ? COLORS.rattrapage : COLORS.primary }}>
                                                    {e.matiereNom || '—'}
                                                    {hasMultipleSalles && (
                                                        <span style={styles.multiSalleBadgeDesktop}>
                                                            ({e.salles.length} salles)
                                                        </span>
                                                    )}
                                                </td>
                                                <td style={styles.td(estPasse)}>
                                                    {e.enseignantNom || 'Non assigné'}
                                                </td>
                                                <td style={styles.td(estPasse)}>
                                                    <div style={styles.salleContainer}>
                                                        {e.salles && e.salles.length > 0 ? (
                                                            e.salles.map((salle, si) => (
                                                                <span key={si} style={styles.sallePill}>
                                                                    <FontAwesomeIcon icon={faDoorOpen} style={styles.salleIcon} />
                                                                    {salle.nom}
                                                                </span>
                                                            ))
                                                        ) : (
                                                            <span style={{ color: COLORS.textLight, fontSize: '0.7rem' }}>
                                                                {e.salleNom || '—'}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td style={styles.td(estPasse)}>
                                                    <span style={styles.badgeSession(estRattrapage)}>
                                                        {estRattrapage ? 'Rattrapage' : 'Normale'}
                                                    </span>
                                                </td>
                                                <td style={styles.td(estPasse)}>
                                                    {e.groupeNom || '—'}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )
                )}
            </div>

            {/* ─── NOTE ─── */}
            {filteredExamens.length > 0 && (
                <div style={styles.noteBox}>
                    <div style={styles.noteItem}>
                        <span style={styles.noteIcon}>•</span>
                        <span><strong>NB :</strong> L'appel se fera une demi-heure avant le début de l'épreuve</span>
                    </div>
                    <div style={styles.noteItem}>
                        <span style={styles.noteIcon}>•</span>
                        <span><strong>Se munir de la CIN, de la Carte d'étudiant et de l'attestation d'inscription</strong> durant toutes les épreuves</span>
                    </div>
                    <div style={styles.noteItem}>
                        <span style={styles.noteIcon}>•</span>
                        <span>Le retard de plus de 15 mn est inadmissible</span>
                    </div>
                    <div style={styles.noteItem}>
                        <span style={styles.noteIcon}>•</span>
                        <span>Veillez respecter les consignes vestimentaires et coupe de cheveux</span>
                    </div>
                </div>
            )}

            {/* ─── SIGNATURE ─── */}
            {filteredExamens.length > 0 && (
                <div style={styles.signature}>
                    <div style={styles.signatureText}>
                        Fait à Fianarantsoa, le {formatDate(today)}
                    </div>
                    <br />
                    <div style={styles.signatureText}>Le chef de service de la Scolarité</div>
                    <div style={styles.signatureName}>
                        <FontAwesomeIcon icon={faUserTie} style={{ color: COLORS.secondary }} />
                        {!loadingChef ? (
                            <span>{chefScolarite.nom}</span>
                        ) : (
                            <span>Chargement...</span>
                        )}
                    </div>
                </div>
            )}
            <br></br>

            {/* ─── FOOTER FIXE ─── */}
            <div style={styles.footer} className="no-print edt-footer">
                <FontAwesomeIcon icon={faSchool} style={{ marginRight: '8px', color: COLORS.secondary }} />
                <span className="footer-full-text">
                    EMIT - École de Management et d'Innovation Technologique - Fianarantsoa, Madagascar
                </span>
                <span className="footer-short-text">EMIT - Fianarantsoa</span>
                {selectedGroupe && (
                    <span style={{ marginLeft: '8px', color: COLORS.primary, fontWeight: '600' }}>
                        - {getGroupeDisplayName(selectedGroupe)}
                    </span>
                )}
                <span style={{ marginLeft: '15px' }}>
                    <button
                        onClick={goToEmploiDuTemps}
                        style={{
                            background: 'transparent',
                            border: '1px solid #6BA9E6',
                            color: '#6BA9E6',
                            padding: '4px 14px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: '400'
                        }}
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={faHome} /> Emploi du temps
                    </button>
                </span>
            </div>
        </div>
    );
};

// ─── STYLES COMPLETS DE A À Z ────────────────────────────────────────────

const styles = {
    // A - Accent, Background
    // B - Body, Badge, Button
    // C - Card, Center, Clear
    // D - Date, Detail
    // F - Filter, Footer
    // G - Groupe
    // H - Header
    // L - Logo
    // M - Mobile, Menu
    // N - Navbar, Note
    // P - Page, Print
    // S - Search, Selection, Signature
    // T - Table, TopBar
    // U - UniHeader

    // ─── PAGE ──────────────────────────────────────────────────────────────
    page: {
        minHeight: '100vh',
        background: COLORS.background,
        padding: '20px',
        fontFamily: "'Inter', sans-serif",
    },

    // ─── CENTER (chargement/erreur/vide) ──────────────────────────────────
    center: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 20px',
        textAlign: 'center',
    },
    retryBtn: {
        marginTop: '12px',
        background: COLORS.secondary,
        color: COLORS.white,
        border: 'none',
        padding: '10px 22px',
        borderRadius: '6px',
        cursor: 'pointer',
        fontWeight: '600',
        fontSize: '0.85rem',
    },

    // ─── NAVBAR ────────────────────────────────────────────────────────────
    navbar: {
        background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.accent} 100%)`,
        padding: '14px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    },
    navLeft: {
        display: 'flex',
        alignItems: 'center',
        gap: '18px',
    },

    // ─── LOGO ──────────────────────────────────────────────────────────────
    logoSection: {
        display: 'flex',
        alignItems: 'center',
        gap: '18px',
    },
    logoWrapper: {
        display: 'flex',
        alignItems: 'center',
        padding: '2px',
    },
    logoImage: {
        width: '70px',
        height: 'auto',
        maxHeight: '60px',
        objectFit: 'contain',
        borderRadius: '6px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
        transition: 'transform 0.3s ease',
        display: 'block',
    },
    logoTextSection: {
        display: 'flex',
        flexDirection: 'column',
    },
    logoTitle: {
        fontSize: '2rem',
        fontWeight: '800',
        color: COLORS.secondary,
        letterSpacing: '4px',
        lineHeight: 1.2,
        marginBottom: '2px',
        textShadow: '0 1px 8px rgba(0,0,0,0.1)',
    },
    logoSubtitle: {
        fontSize: '0.75rem',
        color: '#a8c8e8',
        letterSpacing: '2px',
        fontWeight: '500',
        opacity: 0.9,
    },

    // ─── HEADER ACTIONS (boutons desktop) ────────────────────────────────
    headerActions: {
        display: 'flex',
        gap: '8px',
        flexWrap: 'wrap',
    },
    printBtn: {
        background: 'rgba(255,255,255,0.15)',
        border: '1px solid rgba(255,255,255,0.2)',
        color: COLORS.white,
        padding: '8px 14px',
        borderRadius: '6px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        fontSize: '0.8rem',
        fontWeight: '600',
        transition: 'all 0.3s ease',
        whiteSpace: 'nowrap',
    },

    // ─── HAMBURGER (mobile) ──────────────────────────────────────────────
    hamburgerBtn: {
        background: 'rgba(255,255,255,0.15)',
        border: '1px solid rgba(255,255,255,0.25)',
        color: COLORS.white,
        width: '40px',
        height: '40px',
        borderRadius: '8px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.1rem',
        flexShrink: 0,
    },

    // ─── MENU MOBILE ──────────────────────────────────────────────────────
    mobileMenuPanel: {
        top: '58px',
        background: COLORS.white,
        borderBottom: `2px solid ${COLORS.secondary}`,
        boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
        padding: '12px 16px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
    },
    mobileMenuTitle: {
        fontSize: '0.95rem',
        fontWeight: '700',
        color: COLORS.primary,
        padding: '6px 4px 10px',
        borderBottom: `1px solid ${COLORS.border}`,
        marginBottom: '4px',
    },
    mobileMenuTitleGroupe: {
        fontWeight: '500',
        color: COLORS.textLight,
        fontSize: '0.85rem',
    },
    mobileMenuBtn: {
        background: '#f5f7fa',
        border: `1px solid ${COLORS.border}`,
        color: COLORS.primary,
        padding: '12px 14px',
        borderRadius: '8px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '0.9rem',
        fontWeight: '600',
        width: '100%',
        textAlign: 'left',
    },

    // ─── TOP BAR (Groupe + Recherche) ────────────────────────────────────
    topBar: {
        background: COLORS.white,
        borderRadius: '10px',
        padding: '10px 16px',
        marginTop: '16px',
        marginBottom: '12px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
    },
    topBarRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        flexWrap: 'wrap',
    },

    // ─── SELECTION GROUPE (à gauche) ─────────────────────────────────────
    selectionSection: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        flexShrink: 0,
        flex: '0 1 auto',
    },
    selectionLabel: {
        fontWeight: '600',
        color: COLORS.primary,
        fontSize: '0.85rem',
        whiteSpace: 'nowrap',
    },
    selectionSelect: {
        padding: '8px 10px',
        border: `1px solid ${COLORS.border}`,
        borderRadius: '6px',
        fontSize: '0.8rem',
        cursor: 'pointer',
        backgroundColor: COLORS.white,
        minWidth: '160px',
        maxWidth: '220px',
        flex: '0 1 auto',
        color: COLORS.text,
        fontWeight: '500',
        outline: 'none',
        transition: 'border-color 0.2s ease',
        textOverflow: 'ellipsis',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
    },

    // ─── RECHERCHE (à droite) ────────────────────────────────────────────
    searchSectionRight: {
        flexShrink: 0,
        minWidth: '180px',
        maxWidth: '280px',
        marginLeft: 'auto',
    },
    searchWrapper: {
        display: 'flex',
        alignItems: 'center',
        background: '#f5f7fa',
        border: `1px solid ${COLORS.border}`,
        borderRadius: '8px',
        padding: '0 10px',
        width: '100%',
        transition: 'all 0.3s ease',
        position: 'relative',
    },
    searchIconLeft: {
        color: COLORS.textLight,
        fontSize: '0.8rem',
        marginRight: '8px',
        flexShrink: 0,
    },
    searchInput: {
        padding: '8px 0',
        border: 'none',
        fontSize: '0.85rem',
        width: '100%',
        outline: 'none',
        background: 'transparent',
        color: COLORS.text,
    },
    clearIcon: {
        color: COLORS.textLight,
        fontSize: '0.7rem',
        cursor: 'pointer',
        padding: '3px',
        flexShrink: 0,
        transition: 'color 0.2s ease',
    },

    // ─── FILTER BAR ──────────────────────────────────────────────────────
    filterBar: {
        background: COLORS.white,
        borderRadius: '10px',
        padding: '8px 16px',
        marginBottom: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px',
        border: `1px solid ${COLORS.border}`,
    },
    filterGroup: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        flexWrap: 'wrap',
    },
    filterSelect: {
        padding: '6px 12px',
        border: `1px solid ${COLORS.border}`,
        borderRadius: '6px',
        fontSize: '0.8rem',
        cursor: 'pointer',
        backgroundColor: COLORS.white,
        minWidth: '140px',
        color: COLORS.primary,
        fontWeight: '500',
    },
    filterCheckbox: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '0.8rem',
        color: COLORS.text,
        cursor: 'pointer',
        fontWeight: '500',
    },
    filterInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '0.8rem',
        color: COLORS.textLight,
        flexWrap: 'wrap',
    },
    totalCours: {
        fontWeight: '600',
        color: COLORS.primary,
        marginLeft: '2px',
    },

    // ─── BODY (tableau) ──────────────────────────────────────────────────
    body: {
        background: COLORS.white,
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        marginBottom: '16px',
    },
    tableWrap: {
        overflowX: 'auto',
        maxHeight: '65vh',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        minWidth: '800px',
    },

    // ─── UNI HEADER (en-tête du tableau) ────────────────────────────────
    uniHeaderCompact: {
        background: COLORS.white,
        padding: '10px 16px',
        borderBottom: `2px solid ${COLORS.secondary}`,
    },
    uniRowCompact: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '12px',
        flexWrap: 'wrap',
    },
    uniCenterCompact: {
        textAlign: 'center',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '3px',
    },
    uniTitleCompact: {
        fontSize: '1.1rem',
        fontWeight: '800',
        color: COLORS.primary,
        letterSpacing: '1px',
    },
    uniAnneeCompact: {
        fontSize: '0.8rem',
        color: COLORS.textLight,
        fontWeight: '500',
    },

    // ─── TABLE HEADERS ──────────────────────────────────────────────────
    th: {
        background: COLORS.primary,
        color: COLORS.white,
        padding: '8px 6px',
        textAlign: 'center',
        border: `1px solid ${COLORS.accent}`,
        fontSize: '0.7rem',
        fontWeight: '700',
        position: 'sticky',
        top: 0,
        zIndex: 2,
        letterSpacing: '0.3px',
    },

    // ─── TABLE CELLS ─────────────────────────────────────────────────────
    td: (estPasse) => ({
        padding: '8px 6px',
        textAlign: 'center',
        border: `1px solid ${COLORS.border}`,
        fontSize: '0.75rem',
        verticalAlign: 'middle',
        opacity: estPasse ? 0.6 : 1,
        background: estPasse ? '#f8f9fa' : COLORS.white,
    }),
    tr: (estPasse, estRattrapage) => ({
        background: estRattrapage ? 'rgba(255,107,107,0.05)' : (estPasse ? '#f8f9fa' : 'transparent'),
        transition: 'background 0.2s ease',
    }),
    tdDate: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '4px',
        flexWrap: 'wrap',
    },
    tdHeure: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '4px',
    },

    // ─── BADGES ──────────────────────────────────────────────────────────
    badgeSession: (estRattrapage) => ({
        display: 'inline-block',
        padding: '3px 12px',
        borderRadius: '20px',
        fontSize: '0.65rem',
        fontWeight: '700',
        background: estRattrapage ? COLORS.rattrapage : COLORS.success,
        color: '#ffffff',
        whiteSpace: 'nowrap',
    }),
    badgePassed: {
        display: 'inline-block',
        padding: '1px 5px',
        borderRadius: '12px',
        fontSize: '0.55rem',
        fontWeight: '700',
        background: '#ffc107',
        color: '#000',
        marginLeft: '3px',
    },

    // ─── SALLES ──────────────────────────────────────────────────────────
    salleContainer: {
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '3px',
    },
    sallePill: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '3px',
        background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.accent} 100%)`,
        color: COLORS.white,
        padding: '2px 8px',
        borderRadius: '12px',
        fontSize: '0.65rem',
        fontWeight: '600',
        whiteSpace: 'nowrap',
    },
    salleIcon: {
        fontSize: '0.5rem',
        opacity: 0.8,
    },
    multiSalleBadgeDesktop: {
        display: 'inline-block',
        marginLeft: '4px',
        fontSize: '0.6rem',
        background: COLORS.secondary,
        color: COLORS.white,
        padding: '1px 6px',
        borderRadius: '8px',
        fontWeight: '600',
    },

    // ─── MOBILE VIEW (cartes) ────────────────────────────────────────────
    mobileContainer: {
        padding: '10px',
    },
    mobileHeader: {
        textAlign: 'center',
        padding: '14px 10px',
        borderBottom: `2px solid ${COLORS.secondary}`,
        marginBottom: '10px',
    },
    mobileHeaderTitle: {
        fontSize: '1.2rem',
        fontWeight: '800',
        color: COLORS.primary,
        letterSpacing: '1px',
    },
    mobileHeaderAnnee: {
        fontSize: '0.85rem',
        color: COLORS.textLight,
        fontWeight: '500',
        marginTop: '3px',
    },
    mobileGroupeInfo: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '6px',
        marginTop: '8px',
        fontSize: '0.8rem',
        color: COLORS.primary,
        fontWeight: '600',
        flexWrap: 'wrap',
    },
    mobileGroupeDot: {
        color: COLORS.secondary,
    },
    mobileHeaderMeta: {
        marginTop: '6px',
        fontSize: '0.8rem',
        color: COLORS.textLight,
    },
    mobileCard: (estPasse) => ({
        marginBottom: '10px',
        borderRadius: '10px',
        overflow: 'hidden',
        border: `2px solid ${COLORS.border}`,
        opacity: estPasse ? 0.7 : 1,
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    }),
    mobileCardHeader: (estRattrapage) => ({
        background: estRattrapage ? COLORS.rattrapage : COLORS.primary,
        padding: '8px 12px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap',
    }),
    mobileCardDate: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        flexWrap: 'wrap',
    },
    mobileCardDay: {
        fontSize: '0.8rem',
        fontWeight: '700',
        color: COLORS.white,
    },
    mobileCardTime: {
        fontSize: '0.75rem',
        color: 'rgba(255,255,255,0.85)',
        display: 'flex',
        alignItems: 'center',
    },
    mobileCardBadge: (estRattrapage) => ({
        background: estRattrapage ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.15)',
        color: COLORS.white,
        padding: '2px 10px',
        borderRadius: '12px',
        fontSize: '0.6rem',
        fontWeight: '700',
        border: estRattrapage ? '1px solid rgba(255,255,255,0.3)' : '1px solid rgba(255,255,255,0.15)',
        whiteSpace: 'nowrap',
    }),
    mobileCardBody: {
        padding: '10px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        background: COLORS.white,
    },
    mobileCardMatiere: (estRattrapage) => ({
        fontSize: '0.95rem',
        fontWeight: '700',
        color: estRattrapage ? COLORS.rattrapage : COLORS.primary,
        marginBottom: '1px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap',
    }),
    mobileCardMultiSalle: {
        fontSize: '0.65rem',
        fontWeight: '600',
        color: COLORS.secondary,
        background: 'rgba(107,169,230,0.15)',
        padding: '1px 8px',
        borderRadius: '10px',
    },
    mobileCardDetail: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '0.75rem',
        color: COLORS.text,
        flexWrap: 'wrap',
    },
    mobileSalleList: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '3px',
    },
    mobileSallePill: {
        background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.accent} 100%)`,
        color: COLORS.white,
        padding: '1px 8px',
        borderRadius: '10px',
        fontSize: '0.65rem',
        fontWeight: '600',
    },
    mobileCardPassed: {
        marginTop: '1px',
        fontSize: '0.65rem',
        fontWeight: '600',
        color: '#ffc107',
        display: 'flex',
        alignItems: 'center',
        gap: '3px',
    },

    // ─── NOTE BOX ────────────────────────────────────────────────────────
    noteBox: {
        marginTop: '14px',
        padding: '14px 18px',
        background: '#f8f9fa',
        borderLeft: `4px solid ${COLORS.secondary}`,
        borderRadius: '8px',
        border: `1px solid ${COLORS.border}`,
    },
    noteItem: {
        display: 'flex',
        alignItems: 'flex-start',
        gap: '8px',
        padding: '2px 0',
        fontSize: '0.78rem',
        color: COLORS.text,
    },
    noteIcon: {
        color: COLORS.secondary,
        marginTop: '1px',
    },

    // ─── SIGNATURE ──────────────────────────────────────────────────────
    signature: {
        marginTop: '14px',
        textAlign: 'right',
        paddingTop: '14px',
        borderTop: `1px solid ${COLORS.border}`,
    },
    signatureName: {
        fontSize: '0.9rem',
        fontWeight: '700',
        color: COLORS.primary,
        marginTop: '3px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: '6px',
        flexWrap: 'wrap',
    },
    signatureText: {
        fontSize: '0.75rem',
        color: COLORS.textLight,
    },

    // ─── FOOTER ──────────────────────────────────────────────────────────
    footer: {
        background: COLORS.white,
        padding: '8px 16px',
        textAlign: 'center',
        fontSize: '0.75rem',
        color: COLORS.textLight,
        borderTop: `1px solid ${COLORS.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '6px',
    },
};

export default AvisExamens;