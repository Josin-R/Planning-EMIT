// pages/Common/GererProfil.jsx
import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faUser, faEnvelope, faPhone, faSave,
    faSpinner, faTimes, faEdit, faUserCircle,
    faMapMarkerAlt, faKey, faLock, faUnlockAlt, faInfoCircle,
    faCheckCircle, faExclamationTriangle, faUsers, faUserTag,
    faCalendarAlt, faClock, faChalkboardTeacher, faDoorOpen
} from '@fortawesome/free-solid-svg-icons';
import authService from '../../services/authService';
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
    borderLight: 'rgba(137,196,225,0.15)',
    danger: '#ef4444',
    success: '#22c55e',
    warning: '#ffc107',
    info: '#03a9f4',
    border: '#C8DFF0',
    cardBg: '#ffffff',
    muted: '#5a7a9a'
};

const GererProfil = () => {
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [userData, setUserData] = useState({
        id: '',
        email: '',
        role: '',
        statut: 'actif',
        referenceId: null,
        nom: '',
        prenom: '',
        telephone: '',
        adresse: ''
    });
    const [formData, setFormData] = useState({});
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    // ─── Récupérer la première lettre du nom ──────────────────────────────
    const getInitial = () => {
        const fullName = `${userData.prenom || ''} ${userData.nom || ''}`.trim();
        if (fullName && fullName.length > 0) {
            return fullName.charAt(0).toUpperCase();
        }
        if (userData.email && userData.email.length > 0) {
            return userData.email.charAt(0).toUpperCase();
        }
        return 'U';
    };

    // ─── Styles pleine largeur ──────────────────────────────────────────────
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
        card: {
            background: 'white',
            border: `1px solid ${C.border}`,
            borderRadius: '24px',
            padding: '32px',
            boxShadow: '0 8px 30px rgba(13,27,75,0.05)',
            marginBottom: '32px'
        },
        profileHeader: {
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            marginBottom: '32px',
            paddingBottom: '24px',
            borderBottom: `2px solid ${C.border}`
        },
        avatar: {
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${C.navy}, ${C.sky})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '2.2rem',
            fontWeight: '700',
            flexShrink: 0,
            textTransform: 'uppercase',
            userSelect: 'none',
            border: `3px solid ${C.sky}`,
            boxShadow: '0 4px 14px rgba(13,27,75,0.25)'
        },
        profileInfo: {
            flex: 1
        },
        profileName: {
            fontSize: '1.5rem',
            fontWeight: '700',
            color: C.navy,
            margin: 0
        },
        profileRole: {
            fontSize: '0.9rem',
            color: C.muted,
            marginTop: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap'
        },
        roleBadge: (role) => ({
            display: 'inline-block',
            padding: '4px 14px',
            borderRadius: '20px',
            fontSize: '0.75rem',
            fontWeight: '700',
            background: role === 'scolarite' ? C.sky : (role === 'enseignant' ? C.success : C.warning),
            color: 'white'
        }),
        statutBadge: (statut) => ({
            display: 'inline-block',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.7rem',
            fontWeight: '600',
            background: statut === 'actif' ? C.success : (statut === 'en_attente' ? C.warning : C.danger),
            color: 'white'
        }),
        sectionTitle: {
            color: C.navy,
            fontSize: '1rem',
            fontWeight: '700',
            marginBottom: '16px',
            paddingBottom: '10px',
            borderBottom: `2px solid ${C.sky}`,
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
        },
        formGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            marginBottom: '24px'
        },
        formGroup: {
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
        },
        label: {
            color: C.navy,
            fontWeight: '600',
            fontSize: '0.82rem',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
        },
        input: {
            width: '100%',
            padding: '12px 16px',
            background: '#F8FAFC',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.navy,
            fontSize: '0.9rem',
            boxSizing: 'border-box',
            outline: 'none',
            transition: 'all 0.25s ease'
        },
        inputDisabled: {
            width: '100%',
            padding: '12px 16px',
            background: '#f0f4f8',
            border: `2px solid ${C.border}`,
            borderRadius: '10px',
            color: C.muted,
            fontSize: '0.9rem',
            boxSizing: 'border-box',
            cursor: 'not-allowed'
        },
        inputError: {
            width: '100%',
            padding: '12px 16px',
            background: '#F8FAFC',
            border: `2px solid ${C.danger}`,
            borderRadius: '10px',
            color: C.navy,
            fontSize: '0.9rem',
            boxSizing: 'border-box',
            outline: 'none',
            transition: 'all 0.25s ease'
        },
        infoBox: {
            background: C.bgPage,
            border: `1px solid ${C.border}`,
            borderRadius: '12px',
            padding: '14px 20px',
            marginTop: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap'
        },
        infoText: {
            color: C.muted,
            fontSize: '0.85rem',
            fontStyle: 'italic'
        },
        actions: {
            display: 'flex',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '20px',
            borderTop: `2px solid ${C.border}`,
            flexWrap: 'wrap'
        },
        // ─── Modal ──────────────────────────────────────────────────────────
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
            width: '500px',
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
        modalActions: {
            display: 'flex',
            gap: '12px',
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: `1px solid ${C.border}`
        },
        btnSave: {
            flex: 1,
            padding: '12px 18px',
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
            padding: '12px 18px',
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
        passwordInfo: {
            fontSize: '0.7rem',
            marginTop: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
        }
    };

    // ─── Chargement des données ────────────────────────────────────────────
    useEffect(() => {
        if (!authService.isAuthenticated()) {
            window.location.href = '/login';
            return;
        }
        loadUserData();
    }, []);

    const loadUserData = async () => {
        setLoading(true);
        try {
            const userId = authService.getUserId();
            const role = authService.getRole();
            const email = authService.getUserEmail();
            const username = authService.getUsername();

            const userInfo = await authService.getUserInfo();

            if (userInfo) {
                const data = {
                    id: userInfo.id || userId,
                    email: userInfo.email || email,
                    role: userInfo.role || role,
                    statut: userInfo.statut || 'actif',
                    referenceId: userInfo.referenceId || null,
                    nom: userInfo.nom || username || '',
                    prenom: userInfo.prenom || '',
                    telephone: userInfo.telephone || '',
                    adresse: userInfo.adresse || ''
                };

                setUserData(data);
                setFormData(data);
            } else {
                const data = {
                    id: userId,
                    email: email,
                    role: role,
                    statut: 'actif',
                    referenceId: null,
                    nom: username || email,
                    prenom: '',
                    telephone: '',
                    adresse: ''
                };

                setUserData(data);
                setFormData(data);
            }
        } catch (error) {
            console.error('❌ Erreur chargement profil:', error);
            toast.error('Erreur lors du chargement du profil');
        } finally {
            setLoading(false);
        }
    };

    // ─── Handlers ──────────────────────────────────────────────────────────
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        if (!authService.isAuthenticated()) {
            toast.error('Veuillez vous reconnecter');
            window.location.href = '/login';
            return;
        }

        setLoading(true);
        const toastId = toast.loading('Sauvegarde du profil...');

        try {
            // Préparer les données à envoyer (inclure l'email)
            const dataToSend = {
                email: formData.email,
                nom: formData.nom,
                prenom: formData.prenom,
                telephone: formData.telephone,
                adresse: formData.adresse
            };

            const response = await authService.updateProfile(dataToSend);

            toast.dismiss(toastId);

            if (response && response.success) {
                setUserData(formData);
                setIsEditing(false);

                const currentUser = authService.getCurrentUser();
                if (currentUser) {
                    currentUser.email = formData.email || currentUser.email;
                    currentUser.nom = formData.nom || currentUser.nom;
                    currentUser.prenom = formData.prenom || currentUser.prenom;
                    currentUser.telephone = formData.telephone || currentUser.telephone;
                    currentUser.adresse = formData.adresse || currentUser.adresse;
                    if (formData.nom || formData.prenom) {
                        currentUser.username = `${formData.prenom || ''} ${formData.nom || ''}`.trim() || currentUser.username;
                    }
                    authService.setCurrentUser(currentUser);
                }

                toast.success('Profil mis à jour avec succès');
                await loadUserData();
            } else {
                toast.error(response?.message || 'Erreur lors de la mise à jour');
            }
        } catch (error) {
            toast.dismiss(toastId);
            console.error('❌ Erreur sauvegarde profil:', error);
            if (error.response?.status === 401) {
                toast.error('Session expirée, veuillez vous reconnecter');
                authService.clearSession();
                window.location.href = '/login';
            } else {
                toast.error('Erreur lors de la sauvegarde');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('Les mots de passe ne correspondent pas');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            toast.error('Le mot de passe doit contenir au moins 6 caractères');
            return;
        }

        setLoading(true);
        const toastId = toast.loading('Changement du mot de passe...');

        try {
            const response = await authService.changePassword(
                passwordData.currentPassword,
                passwordData.newPassword
            );

            toast.dismiss(toastId);

            if (response && response.success) {
                toast.success('Mot de passe changé avec succès');
                setShowPasswordModal(false);
                setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                });
            } else {
                toast.error(response?.message || 'Erreur lors du changement de mot de passe');
            }
        } catch (error) {
            toast.dismiss(toastId);
            console.error('❌ Erreur changement mot de passe:', error);
            toast.error('Erreur lors du changement de mot de passe');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setFormData(userData);
        setIsEditing(false);
    };

    // ─── Rendu des champs ──────────────────────────────────────────────────
    // ⚠️ MODIFICATION ICI : L'email n'est plus désactivé en mode édition
    const renderField = (label, name, type = 'text') => {
        const value = isEditing ? formData[name] : userData[name];
        const onChange = isEditing ? handleInputChange : null;
        const isRole = name === 'role';
        const isStatut = name === 'statut';
        const isReference = name === 'referenceId';

        // Seul le champ email est modifiable en mode édition
        const isDisabled = !isEditing || isRole || isStatut || isReference;

        return (
            <div style={styles.formGroup}>
                <label style={styles.label}>{label}</label>
                <input
                    type={type}
                    name={name}
                    value={value || ''}
                    onChange={onChange}
                    disabled={isDisabled}
                    style={isDisabled ? styles.inputDisabled : styles.input}
                    placeholder={isDisabled ? '' : `Entrez votre ${label.toLowerCase()}`}
                />
            </div>
        );
    };

    // ─── Rendu principal ────────────────────────────────────────────────────
    if (loading && !userData.id) {
        return (
            <div style={styles.container}>
                <div style={{ textAlign: 'center', padding: '80px 20px' }}>
                    <FontAwesomeIcon icon={faSpinner} spin style={{ fontSize: '2.5rem', color: C.sky }} />
                    <p style={{ marginTop: '16px', color: C.textMuted, fontSize: '1.1rem' }}>Chargement du profil...</p>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <style>
                {`
                    @keyframes fadeInUp {
                        from { opacity: 0; transform: translateY(20px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    @keyframes fadeIn {
                        from { opacity: 0; transform: scale(0.96); }
                        to { opacity: 1; transform: scale(1); }
                    }
                    .btn-hover:hover {
                        transform: translateY(-2px);
                        box-shadow: 0 6px 16px rgba(13,27,75,0.2) !important;
                    }
                    input:focus, select:focus {
                        outline: none;
                        border-color: ${C.sky} !important;
                        box-shadow: 0 0 0 3px rgba(137,196,225,0.2);
                    }
                `}
            </style>

            {/* ─── HEADER ─── */}
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>
                        <FontAwesomeIcon icon={faUserCircle} style={{ color: C.sky }} />
                        Mon Profil
                    </h1>
                    <p style={styles.subtitle}>Gérez vos informations personnelles</p>
                </div>
                <div style={styles.headerBtns}>
                    <button
                        style={styles.btn(C.warning, 'white')}
                        onClick={() => setShowPasswordModal(true)}
                        className="btn-hover"
                    >
                        <FontAwesomeIcon icon={faKey} /> Changer mot de passe
                    </button>
                    {!isEditing ? (
                        <button 
                            style={styles.btn(C.navy, 'white')} 
                            onClick={() => setIsEditing(true)} 
                            className="btn-hover"
                        >
                            <FontAwesomeIcon icon={faEdit} /> Modifier le profil
                        </button>
                    ) : (
                        <button 
                            style={styles.btn(C.danger, 'white')} 
                            onClick={handleCancel} 
                            className="btn-hover"
                        >
                            <FontAwesomeIcon icon={faTimes} /> Annuler
                        </button>
                    )}
                </div>
            </div>

            {/* ─── CARD PRINCIPAL ─── */}
            <div style={styles.card}>
                {/* En-tête du profil */}
                <div style={styles.profileHeader}>
                    <div style={styles.avatar}>
                        {getInitial()}
                    </div>
                    <div style={styles.profileInfo}>
                        <h2 style={styles.profileName}>
                            {(() => {
                                const fullName = `${userData.nom || ''} ${userData.prenom || ''}`.trim();
                                if (fullName) return fullName;
                                if (userData.email) return userData.email.split('@')[0];
                                return 'Utilisateur';
                            })()}
                        </h2>
                        <div style={styles.profileRole}>
                            <span style={styles.roleBadge(userData.role)}>
                                <FontAwesomeIcon icon={faUserTag} style={{ marginRight: '4px' }} />
                                {userData.role === 'scolarite' ? 'Scolarité' :
                                 userData.role === 'enseignant' ? 'Enseignant' :
                                 userData.role === 'etudiant' ? 'Étudiant' : userData.role}
                            </span>
                            <span>•</span>
                            <span style={styles.statutBadge(userData.statut)}>
                                {userData.statut === 'actif' ? 'Actif' :
                                 userData.statut === 'en_attente' ? 'En attente' : userData.statut}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Informations du compte */}
                <div style={{ marginBottom: '24px' }}>
                    <h4 style={styles.sectionTitle}>
                        <FontAwesomeIcon icon={faInfoCircle} style={{ color: C.sky }} />
                        Informations du compte
                    </h4>
                    <div style={styles.formGrid}>
                        {/* ✅ L'email est maintenant modifiable en mode édition */}
                        {renderField('Email', 'email', 'email')}
                        {renderField('Rôle', 'role', 'text')}
                        {renderField('Statut', 'statut', 'text')}
                        {renderField('ID Référence', 'referenceId', 'text')}
                    </div>
                </div>

                {/* Informations personnelles */}
                <div>
                    <h4 style={styles.sectionTitle}>
                        <FontAwesomeIcon icon={faUser} style={{ color: C.sky }} />
                        Informations personnelles
                    </h4>
                    <div style={styles.formGrid}>
                        {renderField('Nom', 'nom')}
                        {renderField('Prénom', 'prenom')}
                        {renderField('Téléphone', 'telephone', 'tel')}
                        {renderField('Adresse', 'adresse')}
                    </div>
                </div>

                {/* Actions */}
                {isEditing && (
                    <div style={styles.actions}>
                        <button
                            style={styles.btn(C.success, 'white')}
                            onClick={handleSave}
                            disabled={loading}
                            className="btn-hover"
                        >
                            {loading ? (
                                <><FontAwesomeIcon icon={faSpinner} spin /> Sauvegarde...</>
                            ) : (
                                <><FontAwesomeIcon icon={faSave} /> Enregistrer</>
                            )}
                        </button>
                        <button 
                            style={styles.btn('white', C.navy)} 
                            onClick={handleCancel} 
                            className="btn-hover"
                        >
                            <FontAwesomeIcon icon={faTimes} /> Annuler
                        </button>
                    </div>
                )}

                {!isEditing && (
                    <div style={styles.infoBox}>
                        <FontAwesomeIcon icon={faInfoCircle} style={{ color: C.sky, fontSize: '1.1rem' }} />
                        <span style={styles.infoText}>
                            Cliquez sur <strong>"Modifier le profil"</strong> pour mettre à jour vos informations personnelles
                        </span>
                    </div>
                )}
            </div>

            {/* ─── MODAL CHANGEMENT DE MOT DE PASSE ─── */}
            {showPasswordModal && (
                <div style={styles.modalOverlay} onClick={() => setShowPasswordModal(false)}>
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>
                                <FontAwesomeIcon icon={faLock} style={{ color: C.sky }} />
                                Changer le mot de passe
                            </h3>
                            <button
                                style={styles.closeBtn}
                                onClick={() => setShowPasswordModal(false)}
                                onMouseEnter={(e) => e.currentTarget.style.color = C.danger}
                                onMouseLeave={(e) => e.currentTarget.style.color = C.border}
                            >
                                <FontAwesomeIcon icon={faTimes} />
                            </button>
                        </div>

                        <div style={styles.modalBody}>
                            <div style={styles.formGrid}>
                                <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
                                    <label style={styles.label}>Mot de passe actuel *</label>
                                    <input
                                        type="password"
                                        name="currentPassword"
                                        value={passwordData.currentPassword}
                                        onChange={handlePasswordChange}
                                        style={styles.input}
                                        placeholder="Entrez votre mot de passe actuel"
                                    />
                                </div>
                                <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
                                    <label style={styles.label}>Nouveau mot de passe *</label>
                                    <input
                                        type="password"
                                        name="newPassword"
                                        value={passwordData.newPassword}
                                        onChange={handlePasswordChange}
                                        style={styles.input}
                                        placeholder="Nouveau mot de passe (minimum 6 caractères)"
                                    />
                                    <small style={styles.passwordInfo}>
                                        <FontAwesomeIcon icon={faInfoCircle} style={{ color: C.info }} />
                                        Minimum 6 caractères
                                    </small>
                                </div>
                                <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
                                    <label style={styles.label}>Confirmer le mot de passe *</label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        value={passwordData.confirmPassword}
                                        onChange={handlePasswordChange}
                                        style={passwordData.confirmPassword && passwordData.confirmPassword !== passwordData.newPassword ? styles.inputError : styles.input}
                                        placeholder="Confirmez le nouveau mot de passe"
                                    />
                                    {passwordData.confirmPassword && passwordData.confirmPassword !== passwordData.newPassword && (
                                        <small style={{ ...styles.passwordInfo, color: C.danger }}>
                                            <FontAwesomeIcon icon={faExclamationTriangle} />
                                            Les mots de passe ne correspondent pas
                                        </small>
                                    )}
                                    {passwordData.confirmPassword && passwordData.confirmPassword === passwordData.newPassword && passwordData.newPassword.length >= 6 && (
                                        <small style={{ ...styles.passwordInfo, color: C.success }}>
                                            <FontAwesomeIcon icon={faCheckCircle} />
                                            Les mots de passe correspondent
                                        </small>
                                    )}
                                </div>
                            </div>

                            <div style={styles.modalActions}>
                                <button
                                    style={styles.btnSave}
                                    onClick={handleChangePassword}
                                    disabled={loading || !passwordData.currentPassword || !passwordData.newPassword || passwordData.newPassword !== passwordData.confirmPassword || passwordData.newPassword.length < 6}
                                    className="btn-hover"
                                >
                                    {loading ? (
                                        <><FontAwesomeIcon icon={faSpinner} spin /> Modification...</>
                                    ) : (
                                        <><FontAwesomeIcon icon={faUnlockAlt} /> Changer le mot de passe</>
                                    )}
                                </button>
                                <button
                                    style={styles.btnCancel}
                                    onClick={() => setShowPasswordModal(false)}
                                    className="btn-hover"
                                >
                                    <FontAwesomeIcon icon={faTimes} /> Annuler
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GererProfil;