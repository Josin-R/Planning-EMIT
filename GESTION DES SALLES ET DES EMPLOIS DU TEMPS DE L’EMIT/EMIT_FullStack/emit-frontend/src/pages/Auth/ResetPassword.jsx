// pages/Auth/ResetPassword.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faLock, faEye, faEyeSlash, faCheck, 
    faArrowLeft, faSpinner, faShieldAlt, faGlobe
} from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';
import api from '../../services/api';
import bgImage from '../../assets/images/emit_accueil_log.png';

// Traductions
const translations = {
    fr: {
        title: 'Nouveau mot de passe',
        subtitle: 'Choisissez un mot de passe sécurisé pour votre compte',
        for: 'Pour',
        newPassword: 'Nouveau mot de passe',
        confirmPassword: 'Confirmer le mot de passe',
        passwordPlaceholder: '•••••••• (min. 6 caractères)',
        passwordPlaceholderConfirm: '••••••••',
        resetPassword: 'Modifier le mot de passe',
        resetting: 'Modification...',
        backToLogin: 'Retour à la connexion',
        passwordMatch: '✓ Les mots de passe correspondent',
        passwordNoMatch: '✗ Les mots de passe ne correspondent pas',
        passwordMinLength: 'Le mot de passe doit contenir au moins 6 caractères',
        invalidLink: 'Lien invalide',
        invalidLinkMessage: 'Ce lien de réinitialisation est invalide ou a expiré.',
        passwordChanged: 'Mot de passe modifié avec succès',
        errorOccurred: 'Erreur lors de la réinitialisation',
        french: 'Français',
        english: 'English',
        malagasy: 'Malagasy'
    },
    en: {
        title: 'New Password',
        subtitle: 'Choose a secure password for your account',
        for: 'For',
        newPassword: 'New password',
        confirmPassword: 'Confirm password',
        passwordPlaceholder: '•••••••• (min. 6 characters)',
        passwordPlaceholderConfirm: '••••••••',
        resetPassword: 'Reset password',
        resetting: 'Resetting...',
        backToLogin: 'Back to login',
        passwordMatch: '✓ Passwords match',
        passwordNoMatch: '✗ Passwords do not match',
        passwordMinLength: 'Password must be at least 6 characters',
        invalidLink: 'Invalid link',
        invalidLinkMessage: 'This reset link is invalid or has expired.',
        passwordChanged: 'Password changed successfully',
        errorOccurred: 'Error resetting password',
        french: 'French',
        english: 'English',
        malagasy: 'Malagasy'
    },
    mg: {
        title: 'Tenimiafina vaovao',
        subtitle: 'Mifidiana tenimiafina azo antoka ho an\'ny kaontinao',
        for: 'Ho an\'ny',
        newPassword: 'Tenimiafina vaovao',
        confirmPassword: 'Hamarino ny tenimiafina',
        passwordPlaceholder: '•••••••• (farafahakeliny 6 tarehintsoratra)',
        passwordPlaceholderConfirm: '••••••••',
        resetPassword: 'Hanova ny tenimiafina',
        resetting: 'Fanovana...',
        backToLogin: 'Hiverina any amin\'ny fidirana',
        passwordMatch: '✓ Mifanaraka ny tenimiafina',
        passwordNoMatch: '✗ Tsy mifanaraka ny tenimiafina',
        passwordMinLength: 'Ny tenimiafina dia tsy maintsy misy farafahakeliny 6 tarehintsoratra',
        invalidLink: 'Rohy tsy marina',
        invalidLinkMessage: 'Tsy marina na lany daty ity rohy famerenana ity.',
        passwordChanged: 'Novana soa aman-tsara ny tenimiafina',
        errorOccurred: 'Hadisoana tamin\'ny fanovana ny tenimiafina',
        french: 'Frantsay',
        english: 'Anglisy',
        malagasy: 'Malagasy'
    }
};

const ResetPassword = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [focusedField, setFocusedField] = useState(null);
    const [isValidLink, setIsValidLink] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();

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

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const emailParam = params.get('email');
        const codeParam = params.get('code');
        
        if (emailParam) setEmail(emailParam);
        if (codeParam) setCode(codeParam);
        
        // Si pas d'email ou de code dans l'URL
        if (!emailParam || !codeParam) {
            setIsValidLink(false);
            toast.error(t.invalidLink);
        }
    }, [location, navigate, t]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) { 
            toast.error(t.passwordNoMatch); 
            return; 
        }
        if (password.length < 6) { 
            toast.error(t.passwordMinLength); 
            return; 
        }
        setLoading(true);
        try {
            const response = await api.post('/Auth/reset-password', { 
                email: email,
                code: code,
                newPassword: password,
                confirmPassword: confirmPassword
            });
            console.log('Réponse reset-password:', response.data);
            
            if (response.data.success) {
                toast.success(t.passwordChanged);
                setTimeout(() => navigate('/login'), 2000);
            } else {
                toast.error(response.data.message || t.errorOccurred);
            }
        } catch (error) {
            console.error('Erreur reset-password:', error);
            toast.error(error.response?.data?.message || t.errorOccurred);
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = (fieldName) => ({
        width: '100%', 
        padding: '12px 42px 12px 14px', 
        border: '2px solid',
        borderColor: focusedField === fieldName ? colors.secondary : colors.border,
        borderRadius: '10px', 
        fontSize: '0.9rem', 
        boxSizing: 'border-box', 
        outline: 'none',
        transition: 'all 0.25s ease',
        boxShadow: focusedField === fieldName ? '0 0 0 3px rgba(137,196,225,0.2)' : 'none',
        color: colors.primary,
        background: 'rgba(255,255,255,0.8)',
    });

    const labelStyle = {
        display: 'block', 
        marginBottom: '6px',
        color: colors.primary, 
        fontWeight: '600', 
        fontSize: '0.78rem',
        letterSpacing: '0.3px',
    };

    // Si le lien est invalide
    if (!isValidLink) {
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
                        background: 'rgba(239,68,68,0.1)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 20px',
                    }}>
                        <FontAwesomeIcon icon={faShieldAlt} style={{ fontSize: '2.5rem', color: colors.danger }} />
                    </div>
                    <h2 style={{ fontSize: '1.6rem', color: colors.primary, marginBottom: '12px' }}>
                        {t.invalidLink}
                    </h2>
                    <p style={{ color: colors.muted, marginBottom: '24px' }}>
                        {t.invalidLinkMessage}
                    </p>
                    <Link to="/forgot-password" style={{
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
                        <FontAwesomeIcon icon={faArrowLeft} /> {t.backToLogin}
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
                    to { opacity: 1; transform: translateY(0); } 
                }
                @keyframes floatShape {
                    0%, 100% { transform: translateY(0) rotate(0deg); }
                    50% { transform: translateY(-20px) rotate(5deg); }
                }
                @keyframes pulseGlow {
                    0%, 100% { box-shadow: 0 0 20px rgba(137,196,225,0.1); }
                    50% { box-shadow: 0 0 30px rgba(137,196,225,0.2); }
                }
                .emit-rp-card { 
                    animation: fadeInUp 0.55s cubic-bezier(0.4,0,0.2,1) both; 
                }
                .emit-rp-btn:hover:not(:disabled) { 
                    transform: translateY(-2px); 
                    box-shadow: 0 12px 28px rgba(13,27,75,0.4) !important; 
                }
                .emit-glow {
                    animation: pulseGlow 3s ease-in-out infinite;
                }
                .language-select option {
                    color: #0D1B4B;
                    background: #ffffff;
                    padding: 8px;
                }
                .emit-rp-link:hover {
                    color: ${colors.secondary} !important;
                }
            `}</style>

            {/* Formes décoratives */}
            <div style={{
                position: 'absolute', top: '-80px', right: '-80px',
                width: '300px', height: '300px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(137,196,225,0.08), transparent 70%)',
                animation: 'floatShape 8s ease-in-out infinite',
                zIndex: 0,
            }} />
            <div style={{
                position: 'absolute', bottom: '-80px', left: '-80px',
                width: '250px', height: '250px',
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
                <div className="emit-rp-card emit-glow" style={{
                    background: 'rgba(255,255,255,0.92)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    borderRadius: '24px',
                    padding: '40px 36px',
                    width: '100%',
                    maxWidth: '440px',
                    boxShadow: '0 32px 64px rgba(0,0,0,0.2), 0 0 0 1px rgba(255,255,255,0.3)',
                    border: '1px solid rgba(255,255,255,0.4)',
                }}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            width: '64px', height: '64px',
                            background: `linear-gradient(135deg, ${colors.primary}, ${colors.accent})`,
                            borderRadius: '16px',
                            marginBottom: '14px',
                            boxShadow: '0 8px 24px rgba(13,27,75,0.3)',
                        }}>
                            <FontAwesomeIcon icon={faShieldAlt} style={{ fontSize: '1.6rem', color: colors.secondary }} />
                        </div>
                        <h1 style={{ 
                            fontSize: '1.6rem', 
                            fontWeight: '800', 
                            color: colors.primary, 
                            margin: '0 0 6px' 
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
                        {email && (
                            <p style={{ 
                                color: colors.muted, 
                                fontSize: '0.75rem', 
                                marginTop: '8px',
                                fontWeight: '500',
                            }}>
                                {t.for} : <strong style={{ color: colors.primary }}>{email}</strong>
                            </p>
                        )}
                    </div>

                    <form onSubmit={handleSubmit}>
                        {/* Nouveau mot de passe / New Password */}
                        <div style={{ marginBottom: '18px' }}>
                            <label style={labelStyle}>
                                <FontAwesomeIcon icon={faLock} style={{ marginRight: '6px', color: colors.secondary }} />
                                {t.newPassword}
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    required 
                                    placeholder={t.passwordPlaceholder}
                                    onFocus={() => setFocusedField('pass')}
                                    onBlur={() => setFocusedField(null)}
                                    style={inputStyle('pass')}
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
                                        fontSize: '0.95rem',
                                        transition: 'color 0.2s ease',
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.color = colors.secondary}
                                    onMouseLeave={(e) => e.currentTarget.style.color = colors.muted}
                                >
                                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                                </button>
                            </div>
                        </div>

                        {/* Confirmer mot de passe / Confirm Password */}
                        <div style={{ marginBottom: '28px' }}>
                            <label style={labelStyle}>
                                <FontAwesomeIcon icon={faLock} style={{ marginRight: '6px', color: colors.secondary }} />
                                {t.confirmPassword}
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showConfirm ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    required 
                                    placeholder={t.passwordPlaceholderConfirm}
                                    onFocus={() => setFocusedField('conf')}
                                    onBlur={() => setFocusedField(null)}
                                    style={inputStyle('conf')}
                                />
                                <button 
                                    type="button" 
                                    onClick={() => setShowConfirm(!showConfirm)} 
                                    style={{
                                        position: 'absolute', 
                                        right: '12px', 
                                        top: '50%', 
                                        transform: 'translateY(-50%)',
                                        background: 'none', 
                                        border: 'none', 
                                        cursor: 'pointer', 
                                        color: colors.muted, 
                                        fontSize: '0.95rem',
                                        transition: 'color 0.2s ease',
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.color = colors.secondary}
                                    onMouseLeave={(e) => e.currentTarget.style.color = colors.muted}
                                >
                                    <FontAwesomeIcon icon={showConfirm ? faEyeSlash : faEye} />
                                </button>
                            </div>
                            {/* Indicateur de correspondance */}
                            {confirmPassword && (
                                <p style={{
                                    fontSize: '0.72rem', 
                                    marginTop: '6px',
                                    color: password === confirmPassword ? colors.success : colors.danger,
                                    fontWeight: '500',
                                }}>
                                    {password === confirmPassword 
                                        ? t.passwordMatch
                                        : t.passwordNoMatch
                                    }
                                </p>
                            )}
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading} 
                            className="emit-rp-btn" 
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
                                <><FontAwesomeIcon icon={faSpinner} spin /> {t.resetting}</>
                            ) : (
                                <><FontAwesomeIcon icon={faCheck} /> {t.resetPassword}</>
                            )}
                        </button>
                    </form>

                    <Link to="/login" style={{
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        gap: '8px',
                        marginTop: '20px', 
                        color: colors.muted, 
                        textDecoration: 'none', 
                        fontSize: '0.82rem', 
                        fontWeight: '500',
                        padding: '8px',
                        borderRadius: '8px',
                        transition: 'all 0.2s ease',
                    }}
                    className="emit-rp-link"
                    onMouseEnter={(e) => {
                        e.currentTarget.style.color = colors.secondary;
                        e.currentTarget.style.background = 'rgba(137,196,225,0.08)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.color = colors.muted;
                        e.currentTarget.style.background = 'transparent';
                    }}>
                        <FontAwesomeIcon icon={faArrowLeft} /> {t.backToLogin}
                    </Link>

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

export default ResetPassword;