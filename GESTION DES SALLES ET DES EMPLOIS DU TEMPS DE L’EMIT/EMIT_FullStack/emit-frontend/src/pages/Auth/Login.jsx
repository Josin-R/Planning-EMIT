// pages/Auth/Login.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faEnvelope, faLock, faUserTag, 
    faSignInAlt, faUserPlus, faKey,
    faSpinner, faEye, faEyeSlash, faGlobe,
    faArrowLeft
} from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';
import authService from '../../services/authService';
import logo from '../../assets/images/logo-emit-log.png';
import bgImage from '../../assets/images/emit_accueil_log.png';

// Traductions
const translations = {
    fr: {
        email: 'Adresse email',
        password: 'Mot de passe',
        role: 'Rôle',
        scolarite: 'Scolarité',
        enseignant: 'Enseignant',
        login: 'Connexion',
        loggingIn: 'Connexion en cours...',
        forgotPassword: 'Mot de passe perdu ?',
        createTeacherAccount: 'Créer un compte enseignant',
        emailPlaceholder: 'nom@exemple.com',
        passwordPlaceholder: '••••••••',
        french: 'Français',
        english: 'English',
        malagasy: 'Malagasy',
        loginSuccess: 'Connexion réussie !',
        invalidCredentials: 'Identifiants incorrects',
        connectionError: 'Erreur de connexion',
        fillAllFields: 'Veuillez remplir tous les champs',
        welcome: 'Accédez à votre espace',
        back: 'Retour'
    },
    en: {
        email: 'Email address',
        password: 'Password',
        role: 'Role',
        scolarite: 'Academic Affairs',
        enseignant: 'Teacher',
        login: 'Login',
        loggingIn: 'Logging in...',
        forgotPassword: 'Forgot password?',
        createTeacherAccount: 'Create teacher account',
        emailPlaceholder: 'name@example.com',
        passwordPlaceholder: '••••••••',
        french: 'French',
        english: 'English',
        malagasy: 'Malagasy',
        loginSuccess: 'Login successful!',
        invalidCredentials: 'Invalid credentials',
        connectionError: 'Connection error',
        fillAllFields: 'Please fill in all fields',
        welcome: 'Access your workspace',
        back: 'Back'
    },
    mg: {
        email: 'Adiresy mailaka',
        password: 'Tenimiafina',
        role: 'Saha',
        scolarite: 'Fianarana',
        enseignant: 'Mpampianatra',
        login: 'Hiditra',
        loggingIn: 'Miditra...',
        forgotPassword: 'Hadino ny tenimiafina?',
        createTeacherAccount: 'Hamorona kaonty mpampianatra',
        emailPlaceholder: 'anarana@ohatra.com',
        passwordPlaceholder: '••••••••',
        french: 'Frantsay',
        english: 'Anglisy',
        malagasy: 'Malagasy',
        loginSuccess: 'Tafiditra soa aman-tsara!',
        invalidCredentials: 'Tsy marina ny mombamomba',
        connectionError: 'Hadisoana tamin\'ny fidirana',
        fillAllFields: 'Fenoy ny saha rehetra',
        welcome: 'Midira amin\'ny toeram-piasanao',
        back: 'Hiverina'
    }
};

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    // ─── Rôle par défaut ──────────────────────────────────────────────────────
    // Récupérer le rôle depuis l'état de navigation (state) ou utiliser 'scolarite' par défaut
    const location = useLocation();
    const defaultRole = location.state?.role || 'scolarite';
    const [role, setRole] = useState(defaultRole);
    
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [focusedField, setFocusedField] = useState(null);
    const navigate = useNavigate();
    
    // Récupérer la langue depuis localStorage ou utiliser 'fr' par défaut
    const [language, setLanguage] = useState(() => {
        const savedLang = localStorage.getItem('preferredLanguage');
        return savedLang || 'fr';
    });

    // Vérifier si on vient d'une autre page (pour afficher le bouton retour)
    const canGoBack = location.state?.from || location.key !== 'default';

    // Sauvegarder la langue dans localStorage quand elle change
    useEffect(() => {
        localStorage.setItem('preferredLanguage', language);
    }, [language]);

    // Obtenir les traductions pour la langue actuelle
    const t = translations[language] || translations.fr;

    useEffect(() => {
        if (authService.isAuthenticated()) {
            const userRole = authService.getRole();
            if (userRole === 'scolarite') navigate('/scolarite', { replace: true });
            else if (userRole === 'enseignant') navigate('/enseignant', { replace: true });
        }
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            toast.error(t.fillAllFields);
            return;
        }
        setLoading(true);
        try {
            const result = await authService.login(email, password, role);
            if (result.success) {
                toast.success(t.loginSuccess);
                if (result.role === 'scolarite') navigate('/scolarite', { replace: true });
                else if (result.role === 'enseignant') navigate('/enseignant', { replace: true });
            } else {
                toast.error(t.invalidCredentials);
            }
        } catch (error) {
            toast.error(t.connectionError);
        } finally {
            setLoading(false);
        }
    };

    // Changement de langue avec mise à jour
    const handleLanguageChange = (e) => {
        const newLang = e.target.value;
        setLanguage(newLang);
        toast.success(`Langue changée en ${translations[newLang].french || newLang}`);
    };

    // Fonction pour revenir en arrière
    const handleGoBack = () => {
        navigate(-1);
    };

    // Couleurs du logo EMIT
    const colors = {
        primary: '#0D1B4B',
        secondary: '#89C4E1',
        accent: '#1A3060',
        white: '#FFFFFF',
        lightBg: 'rgba(13,27,75,0.05)',
        lightBorder: 'rgba(13,27,75,0.1)',
    };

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
                    from { opacity: 0; transform: translateY(32px); }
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
                .emit-login-card { 
                    animation: fadeInUp 0.55s cubic-bezier(0.4,0,0.2,1) both; 
                }
                .emit-login-btn:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 12px 32px rgba(13,27,75,0.4) !important;
                }
                .emit-link-btn:hover { color: ${colors.secondary} !important; text-decoration: underline; }
                .emit-select option { color: #0D1B4B; background: #ffffff; }
                .emit-register-btn:hover { 
                    background: rgba(137,196,225,0.12) !important; 
                    color: ${colors.secondary} !important;
                    border-color: ${colors.secondary} !important;
                    transform: translateY(-1px);
                }
                .emit-input:focus {
                    border-color: ${colors.secondary} !important;
                    box-shadow: 0 0 0 3px rgba(137,196,225,0.2) !important;
                }
                .emit-select:focus {
                    border-color: ${colors.secondary} !important;
                    box-shadow: 0 0 0 3px rgba(137,196,225,0.2) !important;
                }
                .emit-glow {
                    animation: pulseGlow 3s ease-in-out infinite;
                }
                .emit-input::placeholder {
                    color: rgba(13,27,75,0.4);
                }
                .language-select option {
                    color: #0D1B4B;
                    background: #ffffff;
                    padding: 8px;
                }
                .emit-language-select:hover {
                    color: ${colors.secondary} !important;
                }
                .emit-back-btn {
                    transition: all 0.3s ease;
                }
                .emit-back-btn:hover {
                    transform: translateX(-3px);
                    color: ${colors.secondary} !important;
                    background: rgba(137,196,225,0.1) !important;
                }
            `}</style>

            {/* Formes décoratives */}
            <div style={{
                position: 'absolute', top: '-80px', right: '-80px',
                width: '320px', height: '320px',
                borderRadius: '50%',
                background: `radial-gradient(circle, ${colors.secondary}15, transparent 70%)`,
                animation: 'floatShape 8s ease-in-out infinite',
                zIndex: 0,
            }} />
            <div style={{
                position: 'absolute', bottom: '-60px', left: '-60px',
                width: '240px', height: '240px',
                borderRadius: '50%',
                background: `radial-gradient(circle, ${colors.secondary}10, transparent 70%)`,
                animation: 'floatShape 10s ease-in-out infinite reverse',
                zIndex: 0,
            }} />
            <div style={{
                position: 'absolute', top: '50%', left: '-100px',
                width: '200px', height: '200px',
                borderRadius: '50%',
                background: `radial-gradient(circle, ${colors.primary}20, transparent 70%)`,
                animation: 'floatShape 12s ease-in-out infinite',
                zIndex: 0,
            }} />

            {/* ─── CARTE DE CONNEXION BLANCHE ─────────────────────────────────── */}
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
                <div className="emit-login-card emit-glow" style={{
                    background: '#FFFFFF',
                    borderRadius: '24px',
                    padding: '40px 36px',
                    width: '100%',
                    maxWidth: '420px',
                    boxShadow: '0 32px 64px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    position: 'relative',
                }}>
                    {/* ─── Bouton retour ───────────────────────────────────────── */}
                    {canGoBack && (
                        <button
                            onClick={handleGoBack}
                            className="emit-back-btn"
                            style={{
                                position: 'absolute',
                                top: '16px',
                                left: '16px',
                                background: 'rgba(13,27,75,0.04)',
                                border: 'none',
                                borderRadius: '50%',
                                width: '36px',
                                height: '36px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                color: '#64748B',
                                fontSize: '0.9rem',
                                transition: 'all 0.3s ease',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(137,196,225,0.1)';
                                e.currentTarget.style.color = colors.secondary;
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(13,27,75,0.04)';
                                e.currentTarget.style.color = '#64748B';
                            }}
                            title={t.back}
                        >
                            <FontAwesomeIcon icon={faArrowLeft} />
                        </button>
                    )}

                    {/* ─── Header - Logo ────────────────────────────────────────── */}
                    <div style={{ 
                        textAlign: 'center', 
                        marginBottom: '28px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            position: 'relative',
                            padding: '8px',
                            borderRadius: '12px',
                            width: '100%',
                            maxWidth: '280px',
                        }}>
                            <img 
                                src={logo} 
                                alt="EMIT Logo" 
                                style={{
                                    width: '100%',
                                    maxWidth: '220px',
                                    height: 'auto',
                                    objectFit: 'contain',
                                    display: 'block',
                                }}
                            />
                        </div>
                    </div>

                    {/* ─── Formulaire ──────────────────────────────────────────── */}
                    <form onSubmit={handleSubmit}>
                        {/* Email */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{
                                display: 'block', marginBottom: '6px',
                                color: '#0D1B4B',
                                fontWeight: '600',
                                fontSize: '0.78rem',
                                letterSpacing: '0.5px',
                            }}>
                                <FontAwesomeIcon icon={faEnvelope} style={{ marginRight: '6px', color: colors.secondary }} />
                                {t.email}
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder={t.emailPlaceholder}
                                autoComplete="email"
                                onFocus={() => setFocusedField('email')}
                                onBlur={() => setFocusedField(null)}
                                className="emit-input"
                                style={{
                                    width: '100%',
                                    padding: '12px 14px',
                                    border: '2px solid',
                                    borderColor: focusedField === 'email' ? colors.secondary : '#E0E7F0',
                                    borderRadius: '10px',
                                    fontSize: '0.9rem',
                                    boxSizing: 'border-box',
                                    outline: 'none',
                                    transition: 'all 0.25s ease',
                                    color: '#0D1B4B',
                                    background: '#F8FAFC',
                                }}
                            />
                        </div>

                        {/* Mot de passe / Password */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{
                                display: 'block', marginBottom: '6px',
                                color: '#0D1B4B',
                                fontWeight: '600',
                                fontSize: '0.78rem',
                                letterSpacing: '0.5px',
                            }}>
                                <FontAwesomeIcon icon={faLock} style={{ marginRight: '6px', color: colors.secondary }} />
                                {t.password}
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    placeholder={t.passwordPlaceholder}
                                    autoComplete="current-password"
                                    onFocus={() => setFocusedField('password')}
                                    onBlur={() => setFocusedField(null)}
                                    className="emit-input"
                                    style={{
                                        width: '100%',
                                        padding: '12px 42px 12px 14px',
                                        border: '2px solid',
                                        borderColor: focusedField === 'password' ? colors.secondary : '#E0E7F0',
                                        borderRadius: '10px',
                                        fontSize: '0.9rem',
                                        boxSizing: 'border-box',
                                        outline: 'none',
                                        transition: 'all 0.25s ease',
                                        color: '#0D1B4B',
                                        background: '#F8FAFC',
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position: 'absolute', right: '12px', top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: 'none', border: 'none',
                                        cursor: 'pointer', color: '#94A3B8',
                                        fontSize: '0.95rem',
                                        display: 'flex', alignItems: 'center',
                                        transition: 'color 0.2s ease',
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.color = colors.secondary}
                                    onMouseLeave={(e) => e.currentTarget.style.color = '#94A3B8'}
                                >
                                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                                </button>
                            </div>
                        </div>

                        {/* Rôle / Role - avec sélection pré-remplie */}
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{
                                display: 'block', marginBottom: '6px',
                                color: '#0D1B4B',
                                fontWeight: '600',
                                fontSize: '0.78rem',
                                letterSpacing: '0.5px',
                            }}>
                                <FontAwesomeIcon icon={faUserTag} style={{ marginRight: '6px', color: colors.secondary }} />
                                {t.role}
                            </label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                onFocus={() => setFocusedField('role')}
                                onBlur={() => setFocusedField(null)}
                                className="emit-select"
                                style={{
                                    width: '100%',
                                    padding: '12px 14px',
                                    border: '2px solid',
                                    borderColor: focusedField === 'role' ? colors.secondary : '#E0E7F0',
                                    borderRadius: '10px',
                                    fontSize: '0.9rem',
                                    background: '#F8FAFC',
                                    cursor: 'pointer',
                                    outline: 'none',
                                    transition: 'all 0.25s ease',
                                    color: '#0D1B4B',
                                    appearance: 'auto',
                                }}
                            >
                                <option value="scolarite" style={{ color: '#0D1B4B', background: '#ffffff' }}>
                                    {t.scolarite}
                                </option>
                                <option value="enseignant" style={{ color: '#0D1B4B', background: '#ffffff' }}>
                                    {t.enseignant}
                                </option>
                            </select>
                        </div>

                        {/* Bouton connexion / Login Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="emit-login-btn"
                            style={{
                                width: '100%',
                                padding: '14px',
                                background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.accent} 100%)`,
                                color: '#fff',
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
                                boxShadow: '0 4px 20px rgba(13,27,75,0.3)',
                                letterSpacing: '0.3px',
                                position: 'relative',
                                overflow: 'hidden',
                            }}
                        >
                            {loading ? (
                                <><FontAwesomeIcon icon={faSpinner} spin /> {t.loggingIn}</>
                            ) : (
                                <><FontAwesomeIcon icon={faSignInAlt} /> {t.login}</>
                            )}
                        </button>
                    </form>

                    {/* ─── Liens ────────────────────────────────────────────────── */}
                    <div style={{
                        marginTop: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                        alignItems: 'center',
                    }}>
                        {/* Mot de passe perdu / Forgot Password */}
                        <Link
                            to="/forgot-password"
                            className="emit-link-btn"
                            style={{
                                color: '#64748B',
                                textDecoration: 'none',
                                fontSize: '0.8rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                transition: 'all 0.2s ease',
                            }}
                        >
                            <FontAwesomeIcon icon={faKey} style={{ fontSize: '0.7rem', color: colors.secondary }} />
                            {t.forgotPassword}
                        </Link>

                        {/* Créer un compte enseignant / Create Teacher Account */}
                        <Link
                            to="/register"
                            className="emit-register-btn"
                            style={{
                                color: '#0D1B4B',
                                textDecoration: 'none',
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 20px',
                                borderRadius: '8px',
                                border: '2px solid #E0E7F0',
                                transition: 'all 0.3s ease',
                                background: '#F8FAFC',
                            }}
                        >
                            <FontAwesomeIcon icon={faUserPlus} style={{ color: colors.secondary }} />
                            {t.createTeacherAccount}
                        </Link>
                    </div>

                    {/* ─── Footer avec sélecteur de langue ────────────────────── */}
                    <div style={{
                        marginTop: '20px',
                        paddingTop: '16px',
                        borderTop: '1px solid #E0E7F0',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '8px',
                    }}>
                        <FontAwesomeIcon icon={faGlobe} style={{ color: '#94A3B8', fontSize: '0.75rem' }} />
                        <select
                            value={language}
                            onChange={handleLanguageChange}
                            className="emit-select language-select"
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: '#64748B',
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                                outline: 'none',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                transition: 'color 0.2s ease',
                                fontWeight: '500',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = colors.secondary}
                            onMouseLeave={(e) => e.currentTarget.style.color = '#64748B'}
                        >
                            <option value="fr" style={{ color: '#0D1B4B' }}>🇫🇷 {t.french}</option>
                            <option value="en" style={{ color: '#0D1B4B' }}>🇬🇧 {t.english}</option>
                            <option value="mg" style={{ color: '#0D1B4B' }}>🇲🇬 {t.malagasy}</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;