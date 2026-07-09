// pages/Auth/Register.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faUserPlus, faEnvelope, faLock, faUser, 
    faPhone, faGraduationCap, faEye, faEyeSlash,
    faSpinner, faCheckCircle, faArrowLeft, faGlobe
} from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';
import authService from '../../services/authService';
import bgImage from '../../assets/images/emit_accueil_log.png';

// Traductions
const translations = {
    fr: {
        title: 'Inscription Enseignant',
        subtitle: 'Créez votre compte pour accéder à la plateforme EMIT',
        titleSuccess: 'Inscription réussie !',
        subtitleSuccess: 'Votre compte a été créé avec succès.',
        redirectMessage: 'Redirection vers la connexion dans quelques secondes...',
        loginNow: 'Se connecter maintenant',
        titleField: 'Titre',
        lastName: 'Nom *',
        firstName: 'Prénom *',
        callName: "Nom d'appel *",
        email: 'Email *',
        phone: 'Téléphone',
        password: 'Mot de passe *',
        confirmPassword: 'Confirmer le mot de passe *',
        passwordPlaceholder: '••••••••',
        register: "S'inscrire",
        registering: 'Inscription en cours...',
        alreadyRegistered: 'Déjà inscrit ?',
        loginLink: 'Se connecter',
        lastNamePlaceholder: 'RAKOTO',
        firstNamePlaceholder: 'Jean',
        callNamePlaceholder: 'Jean',
        emailPlaceholder: 'jean.rakoto@emit.edu',
        phonePlaceholder: '0321234567',
        required: 'Ce champ est requis',
        lettersOnly: 'Lettres et espaces uniquement',
        invalidEmail: 'Email invalide',
        phoneDigits: '9 ou 10 chiffres',
        passwordMinLength: 'Minimum 6 caractères',
        passwordMismatch: 'Les mots de passe ne correspondent pas',
        registrationSuccess: 'Inscription réussie !',
        registrationError: "Erreur lors de l'inscription",
        configError: 'Erreur de configuration. Contactez l\'administrateur.',
        serverError: 'Erreur de connexion au serveur',
        fixErrors: 'Veuillez corriger les erreurs',
        french: 'Français',
        english: 'English',
        malagasy: 'Malagasy'
    },
    en: {
        title: 'Teacher Registration',
        subtitle: 'Create your account to access the EMIT platform',
        titleSuccess: 'Registration successful!',
        subtitleSuccess: 'Your account has been created successfully.',
        redirectMessage: 'Redirecting to login in a few seconds...',
        loginNow: 'Login now',
        titleField: 'Title',
        lastName: 'Last name *',
        firstName: 'First name *',
        callName: 'Display name *',
        email: 'Email *',
        phone: 'Phone',
        password: 'Password *',
        confirmPassword: 'Confirm password *',
        passwordPlaceholder: '••••••••',
        register: 'Register',
        registering: 'Registering...',
        alreadyRegistered: 'Already registered?',
        loginLink: 'Login',
        lastNamePlaceholder: 'RAKOTO',
        firstNamePlaceholder: 'John',
        callNamePlaceholder: 'John',
        emailPlaceholder: 'john.doe@emit.edu',
        phonePlaceholder: '0321234567',
        required: 'This field is required',
        lettersOnly: 'Letters and spaces only',
        invalidEmail: 'Invalid email',
        phoneDigits: '9 or 10 digits',
        passwordMinLength: 'Minimum 6 characters',
        passwordMismatch: 'Passwords do not match',
        registrationSuccess: 'Registration successful!',
        registrationError: 'Registration error',
        configError: 'Configuration error. Please contact administrator.',
        serverError: 'Server connection error',
        fixErrors: 'Please fix the errors',
        french: 'French',
        english: 'English',
        malagasy: 'Malagasy'
    },
    mg: {
        title: 'Fisoratana Mpampianatra',
        subtitle: 'Hamorona kaonty hidirana amin\'ny sehatra EMIT',
        titleSuccess: 'Vita soa aman-tsara ny fisoratana!',
        subtitleSuccess: 'Noforonina soa aman-tsara ny kaontinao.',
        redirectMessage: 'Hiverina any amin\'ny fidirana ao anatin\'ny segondra vitsivitsy...',
        loginNow: 'Hiditra ankehitriny',
        titleField: 'Saha',
        lastName: 'Anarana *',
        firstName: 'Fanampiny *',
        callName: 'Anarana antso *',
        email: 'Mailaka *',
        phone: 'Telefaona',
        password: 'Tenimiafina *',
        confirmPassword: 'Hamarino ny tenimiafina *',
        passwordPlaceholder: '••••••••',
        register: 'Hisoratra',
        registering: 'Fisoratana...',
        alreadyRegistered: 'Efa voasoratra?',
        loginLink: 'Hiditra',
        lastNamePlaceholder: 'RAKOTO',
        firstNamePlaceholder: 'Jean',
        callNamePlaceholder: 'Jean',
        emailPlaceholder: 'jean.rakoto@emit.edu',
        phonePlaceholder: '0321234567',
        required: 'Tsy maintsy fenoina ity saha ity',
        lettersOnly: 'Taratasy sy elanelana ihany',
        invalidEmail: 'Tsy marina ny mailaka',
        phoneDigits: 'Isa 9 na 10',
        passwordMinLength: 'Farafahakeliny 6 tarehintsoratra',
        passwordMismatch: 'Tsy mifanaraka ny tenimiafina',
        registrationSuccess: 'Vita soa aman-tsara ny fisoratana!',
        registrationError: 'Hadisoana tamin\'ny fisoratana',
        configError: 'Hadisoana tamin\'ny fanamboarana. Mifandraisa amin\'ny mpitantana.',
        serverError: 'Hadisoana tamin\'ny fifandraisana tamin\'ny servery',
        fixErrors: 'Fanamboarana ny hadisoana',
        french: 'Frantsay',
        english: 'Anglisy',
        malagasy: 'Malagasy'
    }
};

const Register = () => {
    const [form, setForm] = useState({
        titre: 'Mr', nom: '', prenom: '', nomAppel: '',
        email: '', telephone: '', motDePasse: '', confirmMotDePasse: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [focusedField, setFocusedField] = useState(null);
    const navigate = useNavigate();
    const titres = ['Dr', 'Mr', 'Mme', 'Pr'];

    // Récupérer la langue depuis localStorage
    const [language, setLanguage] = useState(() => {
        const savedLang = localStorage.getItem('preferredLanguage');
        return savedLang || 'fr';
    });

    // Obtenir les traductions pour la langue actuelle
    const t = translations[language] || translations.fr;

    // Changement de langue
    const handleLanguageChange = (e) => {
        const newLang = e.target.value;
        setLanguage(newLang);
        localStorage.setItem('preferredLanguage', newLang);
        toast.success(`Langue changée en ${translations[newLang].french || newLang}`);
    };

    const colors = {
        primary: '#0D1B4B',
        secondary: '#89C4E1',
        accent: '#1A3060',
        white: '#FFFFFF',
        border: '#E0E7F0',
        muted: '#64748B',
        danger: '#ef4444',
        success: '#22c55e',
    };

    const validateField = (name, value) => {
        switch (name) {
            case 'nom': case 'prenom': case 'nomAppel':
                if (!value.trim()) return t.required;
                if (!/^[A-Za-zÀ-ÿ\s]+$/.test(value)) return t.lettersOnly;
                return '';
            case 'email':
                if (!value.trim()) return t.required;
                if (!/^[^\s@]+@([^\s@]+\.)+[^\s@]+$/.test(value)) return t.invalidEmail;
                return '';
            case 'telephone':
                if (value && !/^[0-9]{9,10}$/.test(value)) return t.phoneDigits;
                return '';
            case 'motDePasse':
                if (!value) return t.required;
                if (value.length < 6) return t.passwordMinLength;
                return '';
            case 'confirmMotDePasse':
                if (value !== form.motDePasse) return t.passwordMismatch;
                return '';
            default: return '';
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
        setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
    };

    const validateForm = () => {
        const newErrors = {};
        ['nom','prenom','nomAppel','email','telephone','motDePasse','confirmMotDePasse'].forEach(f => {
            newErrors[f] = validateField(f, form[f]);
        });
        setErrors(newErrors);
        return !Object.values(newErrors).some(e => e);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) { 
            toast.error(t.fixErrors); 
            return; 
        }
        setLoading(true);
        try {
            const userData = {
                titre: form.titre, nom: form.nom, prenom: form.prenom,
                nomAppel: form.nomAppel, email: form.email,
                telephone: form.telephone, motDePasse: form.motDePasse
            };
            if (!authService || typeof authService.register !== 'function') {
                toast.error(t.configError);
                setLoading(false);
                return;
            }
            const result = await authService.register(userData);
            if (result.success) {
                setSubmitSuccess(true);
                toast.success(t.registrationSuccess);
                setTimeout(() => navigate('/login'), 3000);
            } else {
                toast.error(result.message || t.registrationError);
            }
        } catch (error) {
            toast.error(t.serverError);
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = (fieldName) => ({
        width: '100%',
        padding: '11px 14px',
        border: '2px solid',
        borderColor: errors[fieldName] ? colors.danger : (focusedField === fieldName ? colors.secondary : colors.border),
        borderRadius: '10px',
        fontSize: '0.88rem',
        boxSizing: 'border-box',
        outline: 'none',
        transition: 'all 0.25s ease',
        boxShadow: focusedField === fieldName ? `0 0 0 3px rgba(137,196,225,0.2)` : 'none',
        color: colors.primary,
        background: 'rgba(255,255,255,0.8)',
    });

    const labelStyle = {
        display: 'block',
        marginBottom: '7px',
        color: colors.primary,
        fontWeight: '600',
        fontSize: '0.78rem',
        letterSpacing: '0.3px',
    };

    if (submitSuccess) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `url(${bgImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                position: 'relative',
                padding: '20px',
                overflow: 'hidden',
            }}>
                <div style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'linear-gradient(135deg, rgba(13,27,75,0.30) 0%, rgba(26,48,96,0.20) 100%)',
                    zIndex: 0,
                }} />
                <div style={{
                    background: 'rgba(255,255,255,0.92)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    borderRadius: '24px',
                    padding: '48px 40px',
                    maxWidth: '420px',
                    width: '100%',
                    textAlign: 'center',
                    boxShadow: '0 32px 64px rgba(0,0,0,0.2), 0 0 0 1px rgba(255,255,255,0.3)',
                    border: '1px solid rgba(255,255,255,0.4)',
                    position: 'relative',
                    zIndex: 1,
                    animation: 'fadeInUp 0.5s ease both',
                }}>
                    <style>{`
                        @keyframes fadeInUp {
                            from { opacity: 0; transform: translateY(28px); }
                            to   { opacity: 1; transform: translateY(0); }
                        }
                    `}</style>
                    <div style={{
                        width: '80px', height: '80px',
                        background: 'rgba(34,197,94,0.1)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 20px',
                    }}>
                        <FontAwesomeIcon icon={faCheckCircle} style={{ fontSize: '2.5rem', color: colors.success }} />
                    </div>
                    <h2 style={{ fontSize: '1.6rem', color: colors.primary, marginBottom: '12px' }}>
                        {t.titleSuccess}
                    </h2>
                    <p style={{ color: colors.muted, marginBottom: '24px' }}>
                        {t.subtitleSuccess}
                    </p>
                    <div style={{
                        background: 'rgba(34,197,94,0.08)',
                        border: `1px solid rgba(34,197,94,0.2)`,
                        borderRadius: '10px',
                        padding: '14px',
                        marginBottom: '20px',
                        color: '#166534',
                        fontSize: '0.85rem',
                    }}>
                        {t.redirectMessage}
                    </div>
                    <Link to="/login" style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        color: colors.primary,
                        textDecoration: 'none',
                        fontWeight: '600',
                        fontSize: '0.88rem',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        transition: 'all 0.2s ease',
                        background: 'rgba(13,27,75,0.05)',
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(137,196,225,0.1)';
                        e.currentTarget.style.color = colors.secondary;
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(13,27,75,0.05)';
                        e.currentTarget.style.color = colors.primary;
                    }}>
                        <FontAwesomeIcon icon={faArrowLeft} /> {t.loginNow}
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            background: `url(${bgImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            position: 'relative',
            overflow: 'hidden',
        }}>
            {/* Overlay pour l'image de fond */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(135deg, rgba(13,27,75,0.30) 0%, rgba(26,48,96,0.20) 100%)',
                zIndex: 0,
            }} />

            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(28px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes floatShape {
                    0%, 100% { transform: translateY(0) rotate(0deg); }
                    50%       { transform: translateY(-20px) rotate(5deg); }
                }
                @keyframes pulseGlow {
                    0%, 100% { box-shadow: 0 0 20px rgba(137,196,225,0.1); }
                    50% { box-shadow: 0 0 30px rgba(137,196,225,0.2); }
                }
                .emit-reg-card { 
                    animation: fadeInUp 0.55s cubic-bezier(0.4,0,0.2,1) both; 
                }
                .emit-reg-btn:hover:not(:disabled) { 
                    transform: translateY(-2px); 
                    box-shadow: 0 12px 28px rgba(13,27,75,0.4) !important; 
                }
                .emit-reg-link:hover { 
                    color: ${colors.secondary} !important; 
                }
                .emit-glow {
                    animation: pulseGlow 3s ease-in-out infinite;
                }
                .language-select option {
                    color: #0D1B4B;
                    background: #ffffff;
                    padding: 8px;
                }
                input:focus, select:focus {
                    border-color: ${colors.secondary} !important;
                }
            `}</style>

            {/* Formes décoratives */}
            <div style={{
                position: 'absolute', top: '-80px', right: '-80px',
                width: '350px', height: '350px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(137,196,225,0.08), transparent 70%)',
                animation: 'floatShape 8s ease-in-out infinite',
                zIndex: 0,
            }} />
            <div style={{
                position: 'absolute', bottom: '-80px', left: '-80px',
                width: '280px', height: '280px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(137,196,225,0.05), transparent 70%)',
                animation: 'floatShape 10s ease-in-out infinite reverse',
                zIndex: 0,
            }} />

            <div style={{
                display: 'flex',
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
                minHeight: '100vh',
                position: 'relative',
                zIndex: 1,
            }}>
                <div className="emit-reg-card emit-glow" style={{
                    background: 'rgba(255,255,255,0.92)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    borderRadius: '24px',
                    padding: '36px 32px',
                    width: '100%',
                    maxWidth: '560px',
                    boxShadow: '0 32px 64px rgba(0,0,0,0.2), 0 0 0 1px rgba(255,255,255,0.3)',
                    border: '1px solid rgba(255,255,255,0.4)',
                }}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            width: '64px', height: '64px',
                            background: `linear-gradient(135deg, ${colors.primary}, ${colors.accent})`,
                            borderRadius: '16px',
                            marginBottom: '14px',
                            boxShadow: '0 8px 24px rgba(13,27,75,0.3)',
                        }}>
                            <FontAwesomeIcon icon={faGraduationCap} style={{ fontSize: '1.6rem', color: colors.secondary }} />
                        </div>
                        <h1 style={{ 
                            fontSize: '1.6rem', 
                            fontWeight: '800', 
                            color: colors.primary, 
                            margin: '0 0 6px', 
                            letterSpacing: '-0.3px' 
                        }}>
                            {t.title}
                        </h1>
                        <p style={{ 
                            color: colors.muted, 
                            fontSize: '0.82rem', 
                            margin: 0,
                            fontWeight: '500',
                        }}>
                            {t.subtitle}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {/* Titre / Title */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>{t.titleField}</label>
                            <select 
                                name="titre" 
                                value={form.titre} 
                                onChange={handleChange}
                                style={inputStyle('titre')}
                                onFocus={() => setFocusedField('titre')}
                                onBlur={() => setFocusedField(null)}
                            >
                                {titres.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>

                        {/* Nom + Prénom / Last name + First name */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                            <div>
                                <label style={labelStyle}>{t.lastName}</label>
                                <input 
                                    type="text" 
                                    name="nom" 
                                    value={form.nom} 
                                    onChange={handleChange}
                                    placeholder={t.lastNamePlaceholder} 
                                    required 
                                    style={inputStyle('nom')}
                                    onFocus={() => setFocusedField('nom')} 
                                    onBlur={() => setFocusedField(null)}
                                />
                                {errors.nom && <span style={{ color: colors.danger, fontSize: '0.7rem', marginTop: '4px', display: 'block' }}>{errors.nom}</span>}
                            </div>
                            <div>
                                <label style={labelStyle}>{t.firstName}</label>
                                <input 
                                    type="text" 
                                    name="prenom" 
                                    value={form.prenom} 
                                    onChange={handleChange}
                                    placeholder={t.firstNamePlaceholder} 
                                    required 
                                    style={inputStyle('prenom')}
                                    onFocus={() => setFocusedField('prenom')} 
                                    onBlur={() => setFocusedField(null)}
                                />
                                {errors.prenom && <span style={{ color: colors.danger, fontSize: '0.7rem', marginTop: '4px', display: 'block' }}>{errors.prenom}</span>}
                            </div>
                        </div>

                        {/* Nom d'appel / Display name */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>
                                <FontAwesomeIcon icon={faUser} style={{ marginRight: '6px', color: colors.secondary }} />
                                {t.callName}
                            </label>
                            <input 
                                type="text" 
                                name="nomAppel" 
                                value={form.nomAppel} 
                                onChange={handleChange}
                                placeholder={t.callNamePlaceholder} 
                                required 
                                style={inputStyle('nomAppel')}
                                onFocus={() => setFocusedField('nomAppel')} 
                                onBlur={() => setFocusedField(null)}
                            />
                            {errors.nomAppel && <span style={{ color: colors.danger, fontSize: '0.7rem', marginTop: '4px', display: 'block' }}>{errors.nomAppel}</span>}
                        </div>

                        {/* Email */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>
                                <FontAwesomeIcon icon={faEnvelope} style={{ marginRight: '6px', color: colors.secondary }} />
                                {t.email}
                            </label>
                            <input 
                                type="email" 
                                name="email" 
                                value={form.email} 
                                onChange={handleChange}
                                placeholder={t.emailPlaceholder} 
                                required 
                                style={inputStyle('email')}
                                onFocus={() => setFocusedField('email')} 
                                onBlur={() => setFocusedField(null)}
                            />
                            {errors.email && <span style={{ color: colors.danger, fontSize: '0.7rem', marginTop: '4px', display: 'block' }}>{errors.email}</span>}
                        </div>

                        {/* Téléphone / Phone */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>
                                <FontAwesomeIcon icon={faPhone} style={{ marginRight: '6px', color: colors.secondary }} />
                                {t.phone}
                            </label>
                            <input 
                                type="tel" 
                                name="telephone" 
                                value={form.telephone} 
                                onChange={handleChange}
                                placeholder={t.phonePlaceholder} 
                                style={inputStyle('telephone')}
                                onFocus={() => setFocusedField('telephone')} 
                                onBlur={() => setFocusedField(null)}
                            />
                            {errors.telephone && <span style={{ color: colors.danger, fontSize: '0.7rem', marginTop: '4px', display: 'block' }}>{errors.telephone}</span>}
                        </div>

                        {/* Mot de passe / Password */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>
                                <FontAwesomeIcon icon={faLock} style={{ marginRight: '6px', color: colors.secondary }} />
                                {t.password}
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input 
                                    type={showPassword ? 'text' : 'password'} 
                                    name="motDePasse"
                                    value={form.motDePasse} 
                                    onChange={handleChange} 
                                    required
                                    placeholder={t.passwordPlaceholder}
                                    style={{ ...inputStyle('motDePasse'), paddingRight: '42px' }}
                                    onFocus={() => setFocusedField('motDePasse')} 
                                    onBlur={() => setFocusedField(null)}
                                />
                                <button 
                                    type="button" 
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{ 
                                        position: 'absolute', 
                                        right: '12px', 
                                        top: '50%', 
                                        transform: 'translateY(-50%)', 
                                        background: 'none', 
                                        border: 'none', 
                                        cursor: 'pointer', 
                                        color: colors.muted,
                                        transition: 'color 0.2s ease',
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.color = colors.secondary}
                                    onMouseLeave={(e) => e.currentTarget.style.color = colors.muted}
                                >
                                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                                </button>
                            </div>
                            {errors.motDePasse && <span style={{ color: colors.danger, fontSize: '0.7rem', marginTop: '4px', display: 'block' }}>{errors.motDePasse}</span>}
                        </div>

                        {/* Confirmer mot de passe / Confirm password */}
                        <div style={{ marginBottom: '24px' }}>
                            <label style={labelStyle}>
                                <FontAwesomeIcon icon={faLock} style={{ marginRight: '6px', color: colors.secondary }} />
                                {t.confirmPassword}
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input 
                                    type={showConfirmPassword ? 'text' : 'password'} 
                                    name="confirmMotDePasse"
                                    value={form.confirmMotDePasse} 
                                    onChange={handleChange} 
                                    required
                                    placeholder={t.passwordPlaceholder}
                                    style={{ ...inputStyle('confirmMotDePasse'), paddingRight: '42px' }}
                                    onFocus={() => setFocusedField('confirmMotDePasse')} 
                                    onBlur={() => setFocusedField(null)}
                                />
                                <button 
                                    type="button" 
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    style={{ 
                                        position: 'absolute', 
                                        right: '12px', 
                                        top: '50%', 
                                        transform: 'translateY(-50%)', 
                                        background: 'none', 
                                        border: 'none', 
                                        cursor: 'pointer', 
                                        color: colors.muted,
                                        transition: 'color 0.2s ease',
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.color = colors.secondary}
                                    onMouseLeave={(e) => e.currentTarget.style.color = colors.muted}
                                >
                                    <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                                </button>
                            </div>
                            {errors.confirmMotDePasse && <span style={{ color: colors.danger, fontSize: '0.7rem', marginTop: '4px', display: 'block' }}>{errors.confirmMotDePasse}</span>}
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading} 
                            className="emit-reg-btn" 
                            style={{
                                width: '100%', 
                                padding: '14px',
                                background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.accent} 100%)`,
                                color: colors.white, 
                                border: 'none', 
                                borderRadius: '12px',
                                fontSize: '0.95rem', 
                                fontWeight: '700', 
                                cursor: loading ? 'not-allowed' : 'pointer',
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center', 
                                gap: '10px',
                                transition: 'all 0.3s ease', 
                                opacity: loading ? 0.7 : 1,
                                boxShadow: '0 4px 16px rgba(13,27,75,0.3)',
                            }}
                        >
                            {loading ? (
                                <><FontAwesomeIcon icon={faSpinner} spin /> {t.registering}</>
                            ) : (
                                <><FontAwesomeIcon icon={faUserPlus} /> {t.register}</>
                            )}
                        </button>
                    </form>

                    <div style={{ 
                        textAlign: 'center', 
                        marginTop: '20px', 
                        fontSize: '0.82rem', 
                        color: colors.muted,
                        fontWeight: '500',
                    }}>
                        {t.alreadyRegistered}{' '}
                        <Link to="/login" className="emit-reg-link" style={{ 
                            color: colors.primary, 
                            textDecoration: 'none', 
                            fontWeight: '600',
                            transition: 'color 0.2s ease',
                        }}>
                            {t.loginLink}
                        </Link>
                    </div>

                    {/* ─── Footer avec sélecteur de langue ────────────────────── */}
                    <div style={{
                        marginTop: '16px',
                        paddingTop: '16px',
                        borderTop: '1px solid rgba(13,27,75,0.08)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '8px',
                    }}>
                        <FontAwesomeIcon icon={faGlobe} style={{ color: '#94A3B8', fontSize: '0.75rem' }} />
                        <select
                            value={language}
                            onChange={handleLanguageChange}
                            className="language-select"
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: colors.muted,
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                                outline: 'none',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                transition: 'color 0.2s ease',
                                fontWeight: '500',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = colors.secondary}
                            onMouseLeave={(e) => e.currentTarget.style.color = colors.muted}
                        >
                            <option value="fr" style={{ color: colors.primary }}>🇫🇷 {t.french}</option>
                            <option value="en" style={{ color: colors.primary }}>🇬🇧 {t.english}</option>
                            <option value="mg" style={{ color: colors.primary }}>🇲🇬 {t.malagasy}</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;