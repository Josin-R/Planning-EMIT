// pages/Etudiant/EmploiDuTempsEtudiant.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faCalendarAlt, faChevronLeft, faChevronRight, faHome,
    faDoorOpen, faChalkboardTeacher, faClock, faUsers,
    faSpinner, faExclamationTriangle, faCalendarWeek, faPrint,
    faDownload, faSchool, faGraduationCap, faMapMarkerAlt,
    faUserGraduate, faSearch, faTimes, faEye, faEyeSlash,
    faInfoCircle, faCheckCircle, faCalendarCheck, faExternalLinkAlt,
    faExclamationCircle, faBars, faSyncAlt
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
const parseTime = (t) => {
    if (!t) return '';
    if (typeof t === 'string') return t.substring(0, 5);
    if (typeof t === 'object' && 'hours' in t)
        return `${String(t.hours).padStart(2, '0')}:${String(t.minutes || 0).padStart(2, '0')}`;
    return String(t).substring(0, 5);
};

const parseDate = (d) => {
    if (!d) return '';
    if (typeof d === 'string') return d.split('T')[0];
    return d;
};

const toMin = (hhmm) => {
    const s = parseTime(hhmm);
    if (!s) return 0;
    const [h, m] = s.split(':').map(Number);
    return h * 60 + (m || 0);
};

const getMondayOf = (dateStr) => {
    const d = new Date(dateStr + 'T12:00:00');
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const mon = new Date(d);
    mon.setDate(d.getDate() + diff);
    return mon.toISOString().split('T')[0];
};

const getWeekDates = (mondayStr) => {
    const base = new Date(mondayStr + 'T12:00:00');
    return Array.from({ length: 6 }, (_, i) => {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        return d.toISOString().split('T')[0];
    });
};

const JOURS_FR = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const MOIS_FR = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOÛ', 'SEP', 'OCT', 'NOV', 'DÉC'];
const MOIS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

const formatDayHeader = (dateStr) => {
    const d = new Date(dateStr + 'T12:00:00');
    return {
        jour: JOURS_FR[d.getDay() === 0 ? 6 : d.getDay() - 1],
        date: String(d.getDate()).padStart(2, '0'),
        mois: MOIS_FR[d.getMonth()],
    };
};

const formatWeekRange = (mondayStr) => {
    const dates = getWeekDates(mondayStr);
    const s = new Date(dates[0] + 'T12:00:00');
    const e = new Date(dates[4] + 'T12:00:00');
    if (s.getMonth() === e.getMonth())
        return `${s.getDate()} – ${e.getDate()} ${MOIS_LONG[e.getMonth()]} ${e.getFullYear()}`;
    return `${s.getDate()} ${MOIS_LONG[s.getMonth()]} – ${e.getDate()} ${MOIS_LONG[e.getMonth()]} ${e.getFullYear()}`;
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

// ─── Vérifie si un cours est mis en pause (exclu) pour une date donnée ──────
// Un cours peut être temporairement suspendu ce jour-là s'il entre en
// conflit avec un cours prioritaire (cf. PeriodesExclusion côté backend).
const estExclu = (cours, dateStr) => {
    if (!cours.periodesExclusion || cours.periodesExclusion.length === 0) return false;
    return cours.periodesExclusion.some(p => dateStr >= p.dateDebut && dateStr <= p.dateFin);
};

// ─── FONCTION PRINCIPALE ──────────────────────────────────────────────────
const mapRecurrentCoursToWeek = (coursList, mondayStr) => {
    const dates = getWeekDates(mondayStr);
    const startDate = dates[0];
    const endDate = dates[5];

    const actifs = coursList.filter(c => {
        const dateDebutStr = c.dateDebut ? c.dateDebut.split('T')[0] : '';
        const dateFinStr = c.dateFin ? c.dateFin.split('T')[0] : '';

        if (!dateDebutStr) return false;
        if (dateDebutStr > endDate) return false;
        if (dateFinStr && dateFinStr < startDate) return false;

        return true;
    });

    const mapped = actifs.map(c => {
        const idx = (c.jourDeLaSemaine || 1) - 1;
        const jourDate = dates[idx] || startDate;

        return {
            ...c,
            jour: jourDate,
            heureDebut: parseTime(c.heureDebut),
            heureFin: parseTime(c.heureFin),
            semaine: getSemaineFromDate(jourDate),
            typeCours: c.typeCours || 'Cours'
        };
    });

    const filtres = mapped.filter(c => {
        if (c.typeCours === 'Examen') return false;
        if (estExclu(c, c.jour)) return false; // ← ignore les cours mis en pause ce jour-là
        return true;
    });

    filtres.sort((a, b) => {
        if (a.jour !== b.jour) {
            return a.jour.localeCompare(b.jour);
        }
        const timeA = toMin(parseTime(a.heureDebut));
        const timeB = toMin(parseTime(b.heureDebut));
        return timeA - timeB;
    });

    return filtres;
};

const getSemaineFromDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T12:00:00');
    if (isNaN(d.getTime())) return '';

    const date = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dayNum = (date.getDay() + 6) % 7;
    date.setDate(date.getDate() - dayNum + 3);
    const firstThursday = date.valueOf();
    date.setMonth(0, 1);
    if (date.getDay() !== 4) {
        date.setMonth(0, 1 + ((4 - date.getDay()) + 7) % 7);
    }
    return 1 + Math.ceil((firstThursday - date) / 604800000);
};

const SLOTS = Array.from({ length: 11 }, (_, i) => {
    const h = i + 7;
    const start = `${String(h).padStart(2, '0')}:00`;
    const end = `${String(h + 1).padStart(2, '0')}:00`;
    return { start, end, label: `${start} - ${end}` };
});

const getColor = (id) => {
    const colors = [COLORS.secondary, '#4CAF50', '#FF9800', '#9C27B0', '#00BCD4', '#E91E63', '#8BC34A', '#FF5722'];
    return colors[(id || 0) % colors.length];
};

const getGroupeDisplayName = (groupe) => {
    if (!groupe) return '';
    const filiere = groupe.filiere || 'INFORMATIQUE';
    const parcours = groupe.parcours || 'TRONC COMMUN';
    const niveau = groupe.niveau || 'L3';
    return `${filiere} - ${parcours} - ${niveau}`;
};

// ─── Données de démonstration ─────────────────────────────────────────────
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

// ─── Composant principal ─────────────────────────────────────────────────────
const EmploiDuTempsEtudiant = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const today = new Date().toISOString().split('T')[0];

    const navigationState = location.state || {};
    const initialGroupeId = navigationState.selectedGroupeId || '';
    const initialGroupe = navigationState.selectedGroupe || null;

    const [groupes, setGroupes] = useState([]);
    const [selectedGroupeId, setSelectedGroupeId] = useState(initialGroupeId);
    const [selectedGroupe, setSelectedGroupe] = useState(initialGroupe);
    const [weekStart, setWeekStart] = useState(() => getMondayOf(today));
    const [cours, setCours] = useState([]);
    const [allCours, setAllCours] = useState([]);
    const [filteredCours, setFilteredCours] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingGroupes, setLoadingGroupes] = useState(true);
    const [error, setError] = useState(null);
    const [hoveredId, setHoveredId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAll, setShowAll] = useState(true);
    const [selectedDate, setSelectedDate] = useState('');
    const [isMobile, setIsMobile] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const [hasExamens, setHasExamens] = useState(false);
    const [examensCount, setExamensCount] = useState(0);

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

    const loadExamens = useCallback(async () => {
        if (!selectedGroupeId) {
            setHasExamens(false);
            setExamensCount(0);
            return;
        }

        try {
            const result = await emploiService.getExamens();
            if (result.success) {
                const allExamens = result.data || [];
                const examensFiltres = allExamens.filter(e => {
                    const eGroupeId = e.groupeId ? parseInt(e.groupeId) : null;
                    return eGroupeId === parseInt(selectedGroupeId);
                });

                const today = new Date().toISOString().split('T')[0];
                const examensAVenir = examensFiltres.filter(e => {
                    const dateExamen = e.dateDebut ? e.dateDebut.split('T')[0] : '';
                    return dateExamen >= today;
                });

                setHasExamens(examensAVenir.length > 0);
                setExamensCount(examensAVenir.length);
            }
        } catch (err) {
            console.error('Erreur chargement examens:', err);
            setHasExamens(false);
            setExamensCount(0);
        }
    }, [selectedGroupeId]);

    const loadGroupes = async () => {
        setLoadingGroupes(true);
        try {
            const response = await api.get('/Groupe');
            console.log('Réponse groupes:', response.data);

            let groupesData = [];
            if (response.data && response.data.success && response.data.data && response.data.data.length > 0) {
                groupesData = response.data.data;
            } else {
                console.log('Utilisation des données de démonstration pour les groupes');
                groupesData = [...DEMO_GROUPES];
            }

            const groupesMap = new Map();
            for (const groupe of groupesData) {
                if (groupe.id && !groupesMap.has(groupe.id)) {
                    groupesMap.set(groupe.id, groupe);
                }
            }

            let groupesUniques = Array.from(groupesMap.values());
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

            console.log('Groupes chargés:', groupesUniques.length);

        } catch (error) {
            console.error("Erreur chargement groupes:", error);
            setGroupes(DEMO_GROUPES);
        } finally {
            setLoadingGroupes(false);
        }
    };

    const loadAllCours = useCallback(async () => {
        if (!selectedGroupeId) return;

        setLoading(true);
        setError(null);

        try {
            const result = await emploiService.getAllAvecExclusions();

            if (result.success && result.data) {
                const filtered = result.data.filter(c => c.groupeId === parseInt(selectedGroupeId));
                setAllCours(filtered);
                const mapped = mapRecurrentCoursToWeek(filtered, weekStart);
                setCours(mapped);
                setFilteredCours(mapped);
                console.log(`✅ ${filtered.length} cours chargés pour le groupe ${selectedGroupeId}`);
            } else {
                const dates = getWeekDates(weekStart);
                const startDate = dates[0];
                const endDate = dates[5];

                const response = await api.get(`/Emploi/range?startDate=${startDate}&endDate=${endDate}`);

                if (response.data && response.data.success) {
                    const tousCours = response.data.data || [];
                    const coursFiltres = tousCours.filter(c => c.groupeId === parseInt(selectedGroupeId));
                    setAllCours(coursFiltres);
                    const mapped = mapRecurrentCoursToWeek(coursFiltres, weekStart);
                    setCours(mapped);
                    setFilteredCours(mapped);
                } else {
                    setAllCours([]);
                    setCours([]);
                    setFilteredCours([]);
                }
            }
        } catch (err) {
            console.error("Erreur chargement cours:", err);
            setError('Impossible de charger votre emploi du temps.');
            setAllCours([]);
            setCours([]);
            setFilteredCours([]);
        } finally {
            setLoading(false);
        }
    }, [selectedGroupeId, weekStart]);

    const applyFilters = useCallback(() => {
        const mapped = mapRecurrentCoursToWeek(allCours, weekStart);
        let filtered = [...mapped];

        if (!showAll && selectedDate) {
            filtered = filtered.filter(c => c.jour === selectedDate);
        }

        if (searchTerm) {
            const t = searchTerm.toLowerCase();
            filtered = filtered.filter(c =>
                c.matiereNom?.toLowerCase().includes(t) ||
                c.enseignantNom?.toLowerCase().includes(t) ||
                c.salleNom?.toLowerCase().includes(t)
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

        setFilteredCours(filtered);
        console.log(`✅ ${filtered.length} cours affichés après filtrage`);
    }, [allCours, showAll, selectedDate, searchTerm, weekStart]);

    const loadWeekCours = useCallback(async () => {
        if (!selectedGroupeId) return;

        // On réutilise allCours (chargé via getAllAvecExclusions dans loadAllCours),
        // qui contient déjà les periodesExclusion de chaque cours.
        // Plus besoin d'un appel réseau séparé à /Emploi/range, qui ne renvoie
        // pas cette information et laisserait passer les cours en pause.
        const data = mapRecurrentCoursToWeek(allCours, weekStart);
        setCours(data);
        setFilteredCours(data);
    }, [weekStart, selectedGroupeId, allCours]);

    useEffect(() => {
        loadGroupes();
    }, []);

    useEffect(() => {
        if (selectedGroupeId) {
            const groupe = groupes.find(g => g.id === parseInt(selectedGroupeId));
            setSelectedGroupe(groupe);
            loadAllCours();
            loadExamens();
        }
    }, [selectedGroupeId, loadAllCours, loadExamens]);

    useEffect(() => {
        if (selectedGroupeId) {
            if (showAll) {
                applyFilters();
            } else {
                loadWeekCours();
            }
        }
    }, [showAll, selectedDate, searchTerm, allCours, selectedGroupeId, applyFilters, loadWeekCours]);

    const handleGroupeChange = (e) => {
        const groupeId = e.target.value;
        setSelectedGroupeId(groupeId);
        setShowAll(true);
        setSelectedDate('');
        setSearchTerm('');

        const groupe = groupes.find(g => g.id === parseInt(groupeId));
        setSelectedGroupe(groupe || null);
    };

    const handleShowAll = () => {
        setShowAll(true);
        setSelectedDate('');
        setSearchTerm('');
    };

    const toggleShowAll = () => {
        const newShowAll = !showAll;
        setShowAll(newShowAll);
        if (newShowAll) {
            setSelectedDate('');
        }
    };

    const prevWeek = () => {
        const d = new Date(weekStart + 'T12:00:00');
        d.setDate(d.getDate() - 7);
        setWeekStart(d.toISOString().split('T')[0]);
    };

    const nextWeek = () => {
        const d = new Date(weekStart + 'T12:00:00');
        d.setDate(d.getDate() + 7);
        setWeekStart(d.toISOString().split('T')[0]);
    };

    const goToday = () => setWeekStart(getMondayOf(today));

    const isCurrentWeek = weekStart === getMondayOf(today);
    const anneeUniv = (() => {
        const d = new Date(weekStart + 'T12:00:00');
        const y = d.getFullYear();
        return d.getMonth() >= 8 ? `${y} – ${y + 1}` : `${y - 1} – ${y}`;
    })();

    const getDisplayDates = useCallback(() => {
        const allDates = getWeekDates(weekStart);
        const samediDate = allDates[5];
        const hasCoursSamedi = (showAll ? filteredCours : cours).some(c => c.jour === samediDate);

        if (hasCoursSamedi) {
            return allDates;
        }
        return allDates.slice(0, 5);
    }, [cours, weekStart, showAll, filteredCours]);

    const handleImprimer = () => {
        window.print();
    };

    const handleExporter = () => {
        alert("Exportation en cours...");
    };

    // ─── Actualiser (rafraîchir les données) ───────────────────────────────
    const handleActualiser = async () => {
        if (!selectedGroupeId) {
            toast('Sélectionnez un groupe pour actualiser', { icon: 'ℹ️' });
            return;
        }
        setRefreshing(true);
        try {
            await Promise.all([loadAllCours(), loadExamens()]);
            toast.success('Emploi du temps actualisé');
        } catch (err) {
            toast.error("Erreur lors de l'actualisation");
        } finally {
            setRefreshing(false);
        }
    };

    const goToExamens = () => {
        if (selectedGroupeId) {
            navigate('/etudiant/examens', {
                state: {
                    selectedGroupeId: selectedGroupeId,
                    selectedGroupe: selectedGroupe
                }
            });
        } else {
            navigate('/etudiant/examens');
        }
    };

    // ─── Vue mobile: cartes par jour ───────────────────────────────────────
    const renderMobileView = () => {
        const displayDatesList = getDisplayDates();
        const coursToDisplay = showAll ? filteredCours : cours;
        const activeList = showAll ? filteredCours : cours;

        return (
            <div style={styles.mobileContainer}>
                {/* En-tête mobile */}
                <div style={styles.mobileHeader}>
                    <div style={styles.mobileHeaderTitle}>EMPLOI DU TEMPS</div>
                    <div style={styles.mobileHeaderAnnee}>{anneeUniv}</div>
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
                        {showAll ? (
                            <span style={{ color: COLORS.success, fontWeight: '600' }}>
                                Tous les cours ({activeList.length})
                            </span>
                        ) : (
                            <span style={{ color: COLORS.secondary }}>
                                {formatWeekRange(weekStart)}
                            </span>
                        )}
                    </div>
                    {hasExamens && (
                        <div style={styles.mobileExamenBadge} onClick={goToExamens}>
                            <FontAwesomeIcon icon={faExclamationCircle} />
                            {examensCount} examen{examensCount > 1 ? 's' : ''} à venir
                        </div>
                    )}
                </div>

                {/* Cartes par jour */}
                {displayDatesList.map((date) => {
                    const { jour, date: d, mois } = formatDayHeader(date);
                    const isToday = date === today;
                    const coursDuJour = coursToDisplay
                        .filter(c => c.jour === date)
                        .sort((a, b) => toMin(a.heureDebut) - toMin(b.heureDebut));

                    return (
                        <div key={date} style={styles.mobileDayCard(isToday)}>
                            <div style={styles.mobileDayHeader(isToday)}>
                                <div style={styles.mobileDayName(isToday)}>{jour}</div>
                                <div style={styles.mobileDayDate}>
                                    <span style={styles.mobileDayNum(isToday)}>{d}</span>
                                    <span style={styles.mobileDayMois(isToday)}>{mois}</span>
                                </div>
                                {isToday && <div style={styles.mobileTodayBadge}>Aujourd'hui</div>}
                            </div>
                            {coursDuJour.length === 0 ? (
                                <div style={styles.mobileNoCours}>Aucun cours</div>
                            ) : (
                                <div style={styles.mobileCoursList}>
                                    {coursDuJour.map((c) => {
                                        const color = getColor(c.matiereId || c.id);
                                        return (
                                            <div key={c.id} style={styles.mobileCoursCard(color)}>
                                                <div style={styles.mobileCoursTime}>
                                                    <FontAwesomeIcon icon={faClock} style={{ fontSize: '0.75rem' }} />
                                                    <span>{c.heureDebut} - {c.heureFin}</span>
                                                </div>
                                                <div style={styles.mobileCoursMatiere}>
                                                    {c.matiereNom || '—'}
                                                </div>
                                                {c.enseignantNom && (
                                                    <div style={styles.mobileCoursEnseignant}>
                                                        <FontAwesomeIcon icon={faChalkboardTeacher} style={{ fontSize: '0.7rem' }} />
                                                        {c.enseignantNom}
                                                    </div>
                                                )}
                                                {c.salleNom && (
                                                    <div style={styles.mobileCoursSalle}>
                                                        <FontAwesomeIcon icon={faDoorOpen} style={{ fontSize: '0.7rem' }} />
                                                        {c.salleNom}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };

    // ─── Vue desktop: grille tableau ───────────────────────────────────────
    const renderGrid = () => {
        const occupied = {};
        const displayDatesList = getDisplayDates();
        const coursToDisplay = showAll ? filteredCours : cours;

        return (
            <div style={styles.tableWrap}>
                <table style={styles.table}>
                    <thead>
                        <tr style={styles.uniHeaderCompact}>
                            <td colSpan={displayDatesList.length + 1} style={styles.uniHeaderCompact}>
                                <div style={styles.uniRowCompact}>
                                    <div style={styles.uniLeftCompact}>
                                        {selectedGroupe && (
                                            <div style={styles.groupeInfoHeader}>
                                                <div style={styles.groupeInfoHeaderItem}>
                                                    <span style={styles.groupeInfoHeaderLabel}>Mention :</span>
                                                    <span style={styles.groupeInfoHeaderValue}>{selectedGroupe.filiere || 'INFORMATIQUE'}</span>
                                                </div>
                                                <div style={styles.groupeInfoHeaderItem}>
                                                    <span style={styles.groupeInfoHeaderLabel}>Parcours :</span>
                                                    <span style={styles.groupeInfoHeaderValue}>{selectedGroupe.parcours || 'TRONC COMMUN'}</span>
                                                </div>
                                                <div style={styles.groupeInfoHeaderItem}>
                                                    <span style={styles.groupeInfoHeaderLabel}>Niveau :</span>
                                                    <span style={styles.groupeInfoHeaderValue}>{selectedGroupe.niveau || 'L3'}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div style={styles.uniCenterCompact}>
                                        <span style={styles.uniTitleCompact}>EMPLOI DU TEMPS</span>
                                        <span style={styles.uniAnneeCompact}>{anneeUniv}</span>
                                        {!showAll && (
                                            <span style={{ fontSize: '0.8rem', color: COLORS.secondary }}>
                                                Semaine du {formatWeekRange(weekStart)}
                                            </span>
                                        )}
                                        {showAll && (
                                            <span style={{ fontSize: '0.8rem', color: COLORS.success }}>
                                                Tous les cours ({filteredCours.length})
                                            </span>
                                        )}
                                      
                                    </div>
                                    <div style={styles.uniRightCompact}>
                                        <span style={styles.weekRangeCompact}>
                                            {showAll ? 'Tous les cours' : formatWeekRange(weekStart)}
                                        </span>
                                    </div>
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <th style={styles.thTimeCompact}>HORAIRES</th>
                            {displayDatesList.map((date, i) => {
                                const { jour, date: d, mois } = formatDayHeader(date);
                                const isToday = date === today;
                                return (
                                    <th key={date} style={styles.thDayCompact(isToday)}>
                                        <div style={styles.dayJourCompact(isToday)}>{jour}</div>
                                        <div style={styles.dayDateCompact}>
                                            <span style={styles.dayNumCompact(isToday)}>{d}</span>
                                            <span style={styles.dayMoisCompact(isToday)}>{mois}</span>
                                        </div>
                                        {isToday && <div style={styles.todayDotCompact} />}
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
                                <tr key={slotIdx} style={styles.trCompact}>
                                    <td style={styles.tdTimeCompact}>
                                        <span style={styles.timeLabelCompact}>{slot.label}</span>
                                    </td>
                                    {displayDatesList.map((date, dayIdx) => {
                                        const cellKey = `${dayIdx}-${slotIdx}`;
                                        if (occupied[cellKey]) return null;

                                        const coursIci = coursToDisplay.find(c => {
                                            if (c.jour !== date) return false;
                                            const cMin = toMin(c.heureDebut);
                                            return cMin >= slotMin && cMin < nextSlotMin;
                                        });

                                        if (!coursIci) {
                                            const isToday = date === today;
                                            return <td key={`${date}-${slotIdx}`} style={styles.tdEmptyCompact(isToday)} />;
                                        }

                                        const startMin = toMin(coursIci.heureDebut);
                                        const endMin = toMin(coursIci.heureFin);
                                        const span = Math.max(1, Math.round((endMin - startMin) / 60));
                                        for (let k = 1; k < span; k++) {
                                            occupied[`${dayIdx}-${slotIdx + k}`] = true;
                                        }

                                        const color = getColor(coursIci.matiereId || coursIci.id);
                                        const isHov = hoveredId === coursIci.id;
                                        const isToday = date === today;

                                        return (
                                            <td
                                                key={`${date}-${slotIdx}`}
                                                rowSpan={span}
                                                style={styles.tdCoursCompact(isToday)}
                                                onMouseEnter={() => setHoveredId(coursIci.id)}
                                                onMouseLeave={() => setHoveredId(null)}
                                            >
                                                <div style={styles.coursBlockCompact(color, span, isHov)}>
                                                    <div style={styles.coursMatiereCompact}>{coursIci.matiereNom || '—'}</div>
                                                    <div style={styles.coursEnseignantCompact}>
                                                        {coursIci.enseignantNom || 'Non assigné'}
                                                    </div>
                                                    {coursIci.salleNom && (
                                                        <div style={styles.coursSalleCompact}>
                                                            {coursIci.salleNom}
                                                        </div>
                                                    )}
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

    if (loadingGroupes) {
        return (
            <div style={styles.center}>
                <FontAwesomeIcon icon={faSpinner} spin style={{ fontSize: '2.5rem', color: COLORS.secondary }} />
                <p style={{ color: COLORS.textLight, marginTop: '16px' }}>Chargement des groupes...</p>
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
                        .edt-search-section { max-width: 100% !important; }
                        .edt-selection-select { min-width: 100% !important; }
                    }

                    /* ─── Responsive: mobile ─── */
                    @media (max-width: 768px) {
                    .edt-topbar-row { 
                        flex-direction: column !important; 
                        align-items: stretch !important;
                        gap: 10px !important;
                        position: relative !important;
                    }
                    .edt-selection-section { 
                        width: 100% !important;
                        flex-wrap: wrap !important;
                    }
                    .edt-selection-select { 
                        min-width: 100% !important;
                        max-width: 100% !important;
                    }
                    .edt-nav-section {
                        position: relative !important;
                        left: auto !important;
                        transform: none !important;
                        width: 100% !important;
                        justify-content: center !important;
                    }
                    .edt-search-section-right {
                        width: 100% !important;
                        max-width: 100% !important;
                        min-width: 100% !important;
                        margin-left: 0 !important;
                    }
                        .edt-page { padding-left: 10px !important; padding-right: 10px !important; }
                        .edt-navbar { padding: 10px 14px !important; }
                        .edt-logo-title { font-size: 1.3rem !important; }
                        .edt-logo-subtitle { display: none !important; }
                        .edt-logo-image { width: 42px !important; max-height: 38px !important; }

                        .edt-topbar { padding: 12px 14px !important; gap: 10px !important; }
                        .edt-selection-section { flex-direction: column !important; align-items: stretch !important; width: 100% !important; gap: 8px !important; }
                        .edt-selection-label { font-size: 0.9rem !important; }
                        .edt-selection-select { min-width: 100% !important; font-size: 1rem !important; padding: 10px 12px !important; }
                        .edt-search-section-right { width: 100% !important; max-width: 100% !important; min-width: 100% !important; margin-left: 0 !important; }
                        .edt-nav-section { width: 100% !important; justify-content: center !important; }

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
                `}
            </style>

            {/* Barre de navigation avec logo — FIXE EN HAUT */}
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
                        <button style={styles.printBtn} onClick={handleActualiser} className="btn-hover" disabled={refreshing}>
                            <FontAwesomeIcon icon={faSyncAlt} spin={refreshing} style={{ marginRight: '6px' }} /> Actualiser
                        </button>
                        <button style={styles.printBtn} onClick={handleExporter} className="btn-hover">
                            <FontAwesomeIcon icon={faDownload} style={{ marginRight: '6px' }} /> Exporter
                        </button>
                        <button
                            style={{
                                ...styles.printBtn,
                                background: hasExamens ? 'rgba(220,53,69,0.3)' : 'rgba(220,53,69,0.15)',
                                border: hasExamens ? '2px solid #DC3545' : '1px solid rgba(220,53,69,0.3)',
                                position: 'relative',
                                fontWeight: hasExamens ? '700' : '600'
                            }}
                            onClick={goToExamens}
                            className="btn-hover"
                        >
                            <FontAwesomeIcon icon={faCalendarCheck} style={{ marginRight: '6px' }} />
                            Mes examens
                            {hasExamens && (
                                <span style={{
                                    position: 'absolute',
                                    top: '-8px',
                                    right: '-8px',
                                    background: COLORS.examen,
                                    color: 'white',
                                    borderRadius: '50%',
                                    width: '20px',
                                    height: '20px',
                                    fontSize: '0.65rem',
                                    fontWeight: '700',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 2px 8px rgba(220,53,69,0.4)'
                                }}>
                                    {examensCount}
                                </span>
                            )}
                            <FontAwesomeIcon icon={faExternalLinkAlt} style={{ marginLeft: '6px', fontSize: '0.65rem' }} />
                        </button>
                    </div>
                ) : (
                    /* ─── Mobile : bouton hamburger qui ouvre le menu ─── */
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

            {/* ─── Menu déroulant mobile : Emploi du temps (Groupe) / Actualiser / Exporter / Imprimer / Examens ─── */}
            {isMobile && mobileMenuOpen && (
                <div style={styles.mobileMenuPanel} className="no-print edt-mobile-menu">
                    <div style={styles.mobileMenuTitle}>
                        <FontAwesomeIcon icon={faCalendarAlt} style={{ marginRight: '8px' }} />
                        Emploi du temps
                        {selectedGroupe && (
                            <span style={styles.mobileMenuTitleGroupe}>
                                {' '}({getGroupeDisplayName(selectedGroupe)})
                            </span>
                        )}
                    </div>

                    <button
                        style={styles.mobileMenuBtn}
                        onClick={() => { handleActualiser(); setMobileMenuOpen(false); }}
                        disabled={refreshing}
                    >
                        <FontAwesomeIcon icon={faSyncAlt} spin={refreshing} /> Actualiser
                    </button>

                    <button
                        style={styles.mobileMenuBtn}
                        onClick={() => { handleExporter(); setMobileMenuOpen(false); }}
                    >
                        <FontAwesomeIcon icon={faDownload} /> Exporter
                    </button>

                    <button
                        style={styles.mobileMenuBtn}
                        onClick={() => { handleImprimer(); setMobileMenuOpen(false); }}
                    >
                        <FontAwesomeIcon icon={faPrint} /> Imprimer
                    </button>

                    <button
                        style={{
                            ...styles.mobileMenuBtn,
                            background: hasExamens ? '#DC3545' : styles.mobileMenuBtn.background,
                            color: hasExamens ? '#fff' : styles.mobileMenuBtn.color,
                        }}
                        onClick={() => { goToExamens(); setMobileMenuOpen(false); }}
                    >
                        <FontAwesomeIcon icon={faCalendarCheck} /> Mes examens
                        {hasExamens && ` (${examensCount})`}
                    </button>
                </div>
            )}

                        {/* ─── BARRE SUPÉRIEURE : Groupe à gauche, Aujourd'hui centré, Recherche à droite ─── */}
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
                            <option value="">-- Sélectionner un groupe --</option>
                            {groupes.map(g => (
                                <option key={g.id} value={g.id}>
                                    {getGroupeDisplayName(g)}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Bouton Aujourd'hui - Parfaitement centré */}
                    <div style={styles.navSection} className="edt-nav-section">
                        <button style={styles.todayBtn(isCurrentWeek)} onClick={goToday} className="btn-hover">
                            <FontAwesomeIcon icon={faHome} style={{ marginRight: '4px' }} /> Aujourd'hui
                        </button>
                    </div>

                    {/* Barre de recherche - À droite */}
                    <div style={styles.searchSectionRight} className="edt-search-section-right">
                        <div style={styles.searchWrapper}>
                            <FontAwesomeIcon icon={faSearch} style={styles.searchIconLeft} />
                            <input
                                type="text"
                                placeholder="Rechercher un cours..."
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

            {/* Filtres supplémentaires */}
            <div style={styles.filterBar} className="no-print edt-filter-bar">
                <div style={styles.filterGroup} className="edt-filter-group">
                    <button
                        onClick={handleShowAll}
                        style={styles.filterBtn(showAll)}
                        className="btn-hover edt-filter-btn"
                    >
                        <FontAwesomeIcon icon={faEye} />
                        Tous les cours
                    </button>
                    <button
                        onClick={toggleShowAll}
                        style={styles.filterBtn(!showAll)}
                        className="btn-hover edt-filter-btn"
                    >
                        <FontAwesomeIcon icon={faCalendarWeek} />
                        Semaine en cours
                    </button>
                    {!showAll && (
                        <>
                            <button style={styles.navBtnSmall} onClick={prevWeek} className="btn-hover edt-nav-btn-small">
                                <FontAwesomeIcon icon={faChevronLeft} />
                            </button>
                            <span style={styles.weekRangeSmall}>{formatWeekRange(weekStart)}</span>
                            <button style={styles.navBtnSmall} onClick={nextWeek} className="btn-hover edt-nav-btn-small">
                                <FontAwesomeIcon icon={faChevronRight} />
                            </button>
                        </>
                    )}
                </div>
                <div style={styles.filterInfo} className="edt-filter-info">
                    <FontAwesomeIcon icon={faInfoCircle} style={{ color: COLORS.secondary }} />
                    <span>
                        {showAll
                            ? `${filteredCours.length} cours au total`
                            : `Semaine du ${formatWeekRange(weekStart)}`}
                    </span>
                    <span style={styles.totalCours}>
                        ({allCours.filter(c => c.typeCours !== 'Examen').length} cours)
                    </span>
                    {selectedGroupe && (
                        <span style={{ color: COLORS.primary, fontWeight: '600', marginLeft: '8px' }}>
                            - {getGroupeDisplayName(selectedGroupe)}
                        </span>
                    )}
                 
                    <button
                        onClick={goToExamens}
                        style={{
                            marginLeft: '12px',
                            padding: '5px 14px',
                            background: hasExamens ? '#DC3545' : 'rgba(220,53,69,0.15)',
                            color: hasExamens ? 'white' : '#DC3545',
                            border: hasExamens ? 'none' : '1px solid rgba(220,53,69,0.3)',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: hasExamens ? '600' : '500',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                        }}
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={faExternalLinkAlt} size="xs" />
                        {hasExamens ? `${examensCount} examen(s)` : 'Examens'}
                    </button>
                </div>
            </div>

            {/* Corps principal */}
            <div style={styles.body}>
                {!selectedGroupeId ? (
                    <div style={styles.center}>
                        <FontAwesomeIcon icon={faUserGraduate} style={{ fontSize: '3rem', color: COLORS.secondary, opacity: 0.5, marginBottom: '16px' }} />
                        <p style={{ color: COLORS.textLight, fontSize: '1rem' }}>Veuillez sélectionner un groupe pour voir votre emploi du temps</p>
                    </div>
                ) : loading ? (
                    <div style={styles.center}>
                        <FontAwesomeIcon icon={faSpinner} spin style={{ fontSize: '2.5rem', color: COLORS.secondary }} />
                        <p style={{ color: COLORS.textLight, marginTop: '16px', fontSize: '1rem' }}>Chargement...</p>
                    </div>
                ) : error ? (
                    <div style={styles.center}>
                        <FontAwesomeIcon icon={faExclamationTriangle} style={{ fontSize: '2.5rem', color: '#e63946', marginBottom: '16px' }} />
                        <p style={{ color: COLORS.textLight, fontSize: '1rem' }}>{error}</p>
                        <button style={styles.retryBtn} onClick={loadAllCours} className="btn-hover">Réessayer</button>
                    </div>
                ) : (showAll ? filteredCours : cours).length === 0 ? (
                    <div style={styles.center}>
                        <FontAwesomeIcon icon={faCalendarAlt} style={{ fontSize: '3rem', color: COLORS.secondary, opacity: 0.3, marginBottom: '16px' }} />
                        <p style={{ color: COLORS.textLight, fontSize: '1rem' }}>Aucun cours {showAll ? 'disponible' : 'cette semaine'}</p>
                        {hasExamens && (
                            <div style={{
                                marginTop: '12px',
                                padding: '10px 18px',
                                background: 'rgba(220,53,69,0.08)',
                                borderRadius: '10px',
                                border: `1px solid ${COLORS.examen}30`
                            }}>
                                <FontAwesomeIcon icon={faExclamationCircle} style={{ color: COLORS.examen, marginRight: '8px' }} />
                                <span style={{ color: COLORS.examen, fontWeight: '600', fontSize: '0.9rem' }}>
                                    {examensCount} examen{examensCount > 1 ? 's' : ''} à venir
                                </span>
                            </div>
                        )}
                        <button
                            onClick={goToExamens}
                            style={{
                                marginTop: '12px',
                                padding: '10px 22px',
                                background: hasExamens ? '#DC3545' : 'rgba(220,53,69,0.15)',
                                color: hasExamens ? 'white' : '#DC3545',
                                border: hasExamens ? 'none' : '1px solid rgba(220,53,69,0.3)',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                fontWeight: hasExamens ? '600' : '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                            className="btn-hover"
                        >
                            <FontAwesomeIcon icon={faCalendarCheck} />
                            {hasExamens ? `Voir ${examensCount} examen(s)` : 'Voir mes examens'}
                        </button>
                    </div>
                ) : (
                    isMobile ? renderMobileView() : renderGrid()
                )}
            </div>

            {/* Légende */}
            {(showAll ? filteredCours : cours).length > 0 && (
                <div style={styles.legend} className="no-print edt-legend">
                    {[...new Map((showAll ? filteredCours : cours).map(c => [c.matiereId, c])).values()].slice(0, 10).map(c => (
                        <div key={c.matiereId} style={styles.legendItem}>
                            <div style={styles.legendDot(getColor(c.matiereId || c.id))} />
                            <span style={styles.legendLabel} className="edt-legend-label">{c.matiereNom}</span>
                        </div>
                    ))}
                  
                    <div style={{ ...styles.legendItem, cursor: 'pointer' }} onClick={goToExamens}>
                        <span style={{ color: '#DC3545', fontSize: '0.8rem', fontWeight: '700' }}>
                            <FontAwesomeIcon icon={faExternalLinkAlt} /> Examens
                        </span>
                    </div>
                </div>
            )}

            {/* Footer — FIXE EN BAS */}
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
                        onClick={goToExamens}
                        style={{
                            background: hasExamens ? '#DC3545' : 'transparent',
                            border: hasExamens ? 'none' : '1px solid #6BA9E6',
                            color: hasExamens ? 'white' : '#6BA9E6',
                            padding: '4px 14px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: hasExamens ? '600' : '400'
                        }}
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={faCalendarCheck} /> Examens
                        {hasExamens && ` (${examensCount})`}
                    </button>
                </span>
            </div>
        </div>
    );
};

// ─── Styles ────────────────────────────────────────────────────────────────
const styles = {
    page: {
        minHeight: '100vh',
        background: COLORS.background,
        padding: '20px',
        fontFamily: "'Inter', sans-serif",
    },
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
        gap: '18px'
    },
    logoSection: {
        display: 'flex',
        alignItems: 'center',
        gap: '18px'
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
    headerActions: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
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
        transition: 'all 0.3s ease'
    },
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

    // ─── Menu déroulant mobile ──────────────────────────────────────────────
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
        position: 'relative',
    },

    // ─── SELECTION GROUPE (à gauche) ─────────────────────────────────────
    selectionSection: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        flex: '0 1 auto',
        minWidth: '200px',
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

    // ─── NAV SECTION (Aujourd'hui - parfaitement centré) ──────────────────
    navSection: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: '1 1 auto',
        position: 'absolute',
        left: '50%',
        transform: 'translateX(-50%)',
    },
    todayBtn: (active) => ({
        background: active ? COLORS.secondary : '#f0f0f0',
        border: 'none',
        color: active ? COLORS.white : COLORS.primary,
        padding: '8px 24px',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '0.9rem',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        whiteSpace: 'nowrap',
        transition: 'all 0.3s ease',
        boxShadow: active ? '0 2px 8px rgba(107,169,230,0.3)' : 'none',
    }),

    // ─── RECHERCHE (à droite) ────────────────────────────────────────────
    searchSectionRight: {
        flexShrink: 0,
        minWidth: '180px',
        maxWidth: '280px',
        marginLeft: 'auto',
        position: 'relative',
        zIndex: 1,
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
    filterBtn: (active) => ({
        background: active ? COLORS.secondary : '#f0f0f0',
        border: 'none',
        color: active ? COLORS.white : COLORS.primary,
        padding: '6px 14px',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '0.8rem',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'all 0.2s ease',
    }),
    navBtnSmall: {
        background: '#f0f0f0',
        border: 'none',
        padding: '6px 10px',
        borderRadius: '4px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        fontSize: '0.8rem',
        color: COLORS.primary,
        transition: 'all 0.3s ease'
    },
    weekRangeSmall: {
        fontSize: '0.8rem',
        color: COLORS.textLight,
        fontWeight: '500',
        padding: '4px 8px',
        background: '#f5f7fa',
        borderRadius: '4px',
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

    body: { background: COLORS.white, borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '16px' },
    center: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', textAlign: 'center' },
    retryBtn: { marginTop: '12px', background: COLORS.secondary, color: COLORS.white, border: 'none', padding: '10px 22px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem' },

    // ─── Vue desktop: tableau ──────────────────────────────────────────────
    tableWrap: { overflowX: 'auto', maxHeight: '65vh' },
    table: { width: '100%', borderCollapse: 'collapse', minWidth: '700px' },

    uniHeaderCompact: { background: COLORS.white, padding: '12px 18px', borderBottom: `2px solid ${COLORS.secondary}` },
    uniRowCompact: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px', flexWrap: 'wrap' },
    uniLeftCompact: { flex: '0 0 auto', minWidth: '280px' },
    groupeInfoHeader: { display: 'flex', flexDirection: 'column', gap: '8px' },
    groupeInfoHeaderItem: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' },
    groupeInfoHeaderLabel: { fontWeight: '700', color: COLORS.textLight, fontSize: '0.8rem', minWidth: '70px' },
    groupeInfoHeaderValue: { fontWeight: '600', color: COLORS.primary, fontSize: '0.9rem' },
    uniCenterCompact: { textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' },
    uniTitleCompact: { fontSize: '1.15rem', fontWeight: '800', color: COLORS.primary, letterSpacing: '1px' },
    uniAnneeCompact: { fontSize: '0.85rem', color: COLORS.textLight, fontWeight: '500' },
    uniRightCompact: { flex: '0 0 auto' },
    weekRangeCompact: { fontSize: '0.85rem', color: COLORS.textLight, fontWeight: '500' },

    thTimeCompact: {
        background: COLORS.primary,
        color: COLORS.white,
        padding: '12px 8px',
        textAlign: 'center',
        border: `1px solid ${COLORS.accent}`,
        width: '110px',
        fontSize: '0.85rem',
        fontWeight: '700',
        position: 'sticky',
        top: 0,
        zIndex: 3,
        letterSpacing: '0.5px'
    },
    thDayCompact: (isToday) => ({
        background: isToday ? COLORS.secondary : COLORS.primary,
        color: COLORS.white,
        padding: '8px 6px',
        textAlign: 'center',
        border: `1px solid ${COLORS.accent}`,
        minWidth: '110px',
        position: 'sticky',
        top: 0,
        zIndex: 2
    }),
    dayJourCompact: (isToday) => ({
        fontSize: '0.8rem',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: '0.3px',
        color: isToday ? COLORS.primary : '#c8ccff',
        marginBottom: '2px'
    }),
    dayDateCompact: { display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '3px' },
    dayNumCompact: (isToday) => ({ fontSize: '1.1rem', fontWeight: '700', color: isToday ? COLORS.primary : COLORS.white, lineHeight: 1 }),
    dayMoisCompact: (isToday) => ({ fontSize: '0.7rem', fontWeight: '500', color: isToday ? COLORS.primary : '#aaaadd' }),
    todayDotCompact: { width: '5px', height: '5px', borderRadius: '50%', background: COLORS.white, margin: '2px auto 0' },

    trCompact: { height: '48px' },
    tdTimeCompact: {
        background: '#f8f9fa',
        border: `1px solid ${COLORS.border}`,
        padding: '8px 8px',
        textAlign: 'center',
        verticalAlign: 'middle',
        position: 'sticky',
        left: 0,
        zIndex: 1,
        minWidth: '110px'
    },
    timeLabelCompact: {
        display: 'block',
        fontSize: '0.9rem',
        fontWeight: '600',
        color: COLORS.primary,
        textAlign: 'center',
        letterSpacing: '0.3px',
        whiteSpace: 'nowrap'
    },
    tdEmptyCompact: (isToday) => ({ border: `1px solid ${COLORS.border}`, background: isToday ? COLORS.goldLight : COLORS.white }),
    tdCoursCompact: (isToday) => ({ border: `1px solid ${COLORS.border}`, padding: '3px', verticalAlign: 'top', background: isToday ? COLORS.goldLight : COLORS.white }),

    coursBlockCompact: (color, span, isHov) => ({
        background: color,
        borderRadius: '6px',
        padding: span === 1 ? '6px 8px' : '8px 10px',
        color: COLORS.white,
        height: `${span * 48 - 6}px`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        gap: '3px',
        overflow: 'hidden',
        cursor: 'default',
        transition: 'all 0.15s',
        transform: isHov ? 'scale(1.01)' : 'scale(1)',
        boxShadow: isHov ? '0 2px 8px rgba(0,0,0,0.15)' : 'none'
    }),
    coursMatiereCompact: { fontWeight: '700', fontSize: '0.95rem', color: COLORS.white, lineHeight: 1.3, textAlign: 'center', marginBottom: '2px' },
    coursEnseignantCompact: { fontSize: '0.85rem', color: 'rgba(255,255,255,0.9)', textAlign: 'center', fontWeight: '500' },
    coursSalleCompact: { fontSize: '0.8rem', color: 'rgba(255,255,255,0.85)', marginTop: '3px', textAlign: 'center', fontWeight: '500' },

    // ─── Vue mobile: cartes ────────────────────────────────────────────────
    mobileContainer: {
        padding: '12px',
    },
    mobileHeader: {
        textAlign: 'center',
        padding: '16px 12px',
        borderBottom: `2px solid ${COLORS.secondary}`,
        marginBottom: '12px',
    },
    mobileHeaderTitle: {
        fontSize: '1.25rem',
        fontWeight: '800',
        color: COLORS.primary,
        letterSpacing: '1px',
    },
    mobileHeaderAnnee: {
        fontSize: '0.9rem',
        color: COLORS.textLight,
        fontWeight: '500',
        marginTop: '4px',
    },
    mobileGroupeInfo: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '8px',
        marginTop: '10px',
        fontSize: '0.85rem',
        color: COLORS.primary,
        fontWeight: '600',
        flexWrap: 'wrap',
    },
    mobileGroupeDot: { color: COLORS.secondary },
    mobileHeaderMeta: {
        marginTop: '8px',
        fontSize: '0.85rem',
    },
    mobileExamenBadge: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        marginTop: '10px',
        padding: '5px 16px',
        background: 'rgba(220,53,69,0.1)',
        color: COLORS.examen,
        borderRadius: '20px',
        fontSize: '0.8rem',
        fontWeight: '700',
        border: `1px solid ${COLORS.examen}40`,
        cursor: 'pointer',
    },
    mobileDayCard: (isToday) => ({
        marginBottom: '12px',
        borderRadius: '10px',
        overflow: 'hidden',
        border: `2px solid ${isToday ? COLORS.secondary : COLORS.border}`,
        boxShadow: isToday ? '0 2px 12px rgba(107,169,230,0.2)' : '0 1px 4px rgba(0,0,0,0.06)',
    }),
    mobileDayHeader: (isToday) => ({
        background: isToday ? COLORS.secondary : COLORS.primary,
        padding: '10px 14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
    }),
    mobileDayName: (isToday) => ({
        fontSize: '1rem',
        fontWeight: '700',
        color: COLORS.white,
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
    }),
    mobileDayDate: {
        display: 'flex',
        alignItems: 'baseline',
        gap: '4px',
    },
    mobileDayNum: (isToday) => ({
        fontSize: '1.15rem',
        fontWeight: '700',
        color: COLORS.white,
    }),
    mobileDayMois: (isToday) => ({
        fontSize: '0.8rem',
        fontWeight: '500',
        color: isToday ? COLORS.primary : '#c8ccff',
    }),
    mobileTodayBadge: {
        fontSize: '0.7rem',
        fontWeight: '600',
        color: COLORS.primary,
        background: COLORS.white,
        padding: '2px 10px',
        borderRadius: '12px',
    },
    mobileNoCours: {
        padding: '16px 14px',
        textAlign: 'center',
        color: COLORS.textLight,
        fontSize: '0.9rem',
        background: '#f8f9fa',
    },
    mobileCoursList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        padding: '10px',
    },
    mobileCoursCard: (color) => ({
        background: color,
        borderRadius: '8px',
        padding: '10px 14px',
        color: COLORS.white,
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
    }),
    mobileCoursTime: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '0.8rem',
        fontWeight: '600',
        color: 'rgba(255,255,255,0.95)',
    },
    mobileCoursMatiere: {
        fontSize: '1rem',
        fontWeight: '700',
        color: COLORS.white,
        lineHeight: 1.3,
    },
    mobileCoursEnseignant: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '0.85rem',
        color: 'rgba(255,255,255,0.9)',
        fontWeight: '500',
    },
    mobileCoursSalle: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '0.8rem',
        color: 'rgba(255,255,255,0.85)',
        fontWeight: '500',
    },

    legend: { display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '6px 0' },
    legendItem: { display: 'flex', alignItems: 'center', gap: '6px', background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: '16px', padding: '5px 12px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' },
    legendDot: (color) => ({ width: '10px', height: '10px', borderRadius: '50%', background: color, flexShrink: 0 }),
    legendLabel: { fontSize: '0.8rem', color: COLORS.text, fontWeight: '500' },
    footer: { background: COLORS.white, padding: '10px 18px', textAlign: 'center', fontSize: '0.8rem', color: COLORS.textLight, borderTop: `1px solid ${COLORS.border}` },
};

export default EmploiDuTempsEtudiant;