// pages/Auth/ForgotPassword.jsx
import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faEnvelope, faArrowLeft, faPaperPlane, faCheck, 
    faSpinner, faShieldAlt, faKey, faGlobe
} from '@fortawesome/free-solid-svg-icons';
import toast from 'react-hot-toast';
import api from '../../services/api';
import bgImage from '../../assets/images/emit_accueil_log.png';

// Traductions
const translations = {
    fr: {
        title: 'Mot de passe oublié',
        subtitle1: 'Entrez votre email pour recevoir un code',
        subtitle2: 'Entrez le code reçu par email',
        subtitle3: 'Choisissez un nouveau mot de passe',
        email: 'Adresse email',
        emailPlaceholder: 'exemple@emit.edu',
        code: 'Code de vérification à 6 chiffres',
        codeLabel: 'Code',
        sendCode: 'Envoyer le code',
        sending: 'Envoi...',
        verifyCode: 'Vérifier le code',
        verifying: 'Vérification...',
        resendCode: 'Renvoyer le code',
        resendIn: 'Renvoyer dans',
        newPassword: 'Nouveau mot de passe',
        confirmPassword: 'Confirmer le mot de passe',
        passwordPlaceholder: '••••••••',
        resetPassword: 'Modifier le mot de passe',
        resetting: 'Modification...',
        backToLogin: 'Retour à la connexion',
        passwordMatch: '✓ Les mots de passe correspondent',
        passwordNoMatch: '✗ Les mots de passe ne correspondent pas',
        passwordMinLength: 'Le mot de passe doit contenir au moins 6 caractères',
        enterCode: 'Veuillez entrer le code à 6 chiffres',
        codeSent: 'Un code a été envoyé à votre email',
        codeVerified: 'Code vérifié avec succès',
        invalidCode: 'Code invalide',
        passwordChanged: 'Mot de passe modifié avec succès',
        errorOccurred: 'Erreur lors de l\'envoi du code',
        french: 'Français',
        english: 'English',
        malagasy: 'Malagasy'
    },
    en: {
        title: 'Forgot Password',
        subtitle1: 'Enter your email to receive a code',
        subtitle2: 'Enter the code received by email',
        subtitle3: 'Choose a new password',
        email: 'Email address',
        emailPlaceholder: 'example@emit.edu',
        code: '6-digit verification code',
        codeLabel: 'Code',
        sendCode: 'Send code',
        sending: 'Sending...',
        verifyCode: 'Verify code',
        verifying: 'Verifying...',
        resendCode: 'Resend code',
        resendIn: 'Resend in',
        newPassword: 'New password',
        confirmPassword: 'Confirm password',
        passwordPlaceholder: '••••••••',
        resetPassword: 'Reset password',
        resetting: 'Resetting...',
        backToLogin: 'Back to login',
        passwordMatch: '✓ Passwords match',
        passwordNoMatch: '✗ Passwords do not match',
        passwordMinLength: 'Password must be at least 6 characters',
        enterCode: 'Please enter the 6-digit code',
        codeSent: 'A code has been sent to your email',
        codeVerified: 'Code verified successfully',
        invalidCode: 'Invalid code',
        passwordChanged: 'Password changed successfully',
        errorOccurred: 'Error sending code',
        french: 'French',
        english: 'English',
        malagasy: 'Malagasy'
    },
    mg: {
        title: 'Hadino ny tenimiafina',
        subtitle1: 'Ampidiro ny adiresy mailakao hahazoana kaody',
        subtitle2: 'Ampidiro ny kaody noraisina tamin\'ny mailaka',
        subtitle3: 'Mifidiana tenimiafina vaovao',
        email: 'Adiresy mailaka',
        emailPlaceholder: 'ohatra@emit.edu',
        code: 'Kaody fanamarinana misy isa 6',
        codeLabel: 'Kaody',
        sendCode: 'Alefaso ny kaody',
        sending: 'Alefa...',
        verifyCode: 'Hamafino ny kaody',
        verifying: 'Fanamarinana...',
        resendCode: 'Alefaso indray ny kaody',
        resendIn: 'Alefaso indray ao anatin\'ny',
        newPassword: 'Tenimiafina vaovao',
        confirmPassword: 'Hamarino ny tenimiafina',
        passwordPlaceholder: '••••••••',
        resetPassword: 'Hanova ny tenimiafina',
        resetting: 'Fanovana...',
        backToLogin: 'Hiverina any amin\'ny fidirana',
        passwordMatch: '✓ Mifanaraka ny tenimiafina',
        passwordNoMatch: '✗ Tsy mifanaraka ny tenimiafina',
        passwordMinLength: 'Ny tenimiafina dia tsy maintsy misy farafahakeliny 6 tarehintsoratra',
        enterCode: 'Ampidiro ny kaody misy isa 6',
        codeSent: 'Nalefa tany amin\'ny mailakao ny kaody',
        codeVerified: 'Voamarina soa aman-tsara ny kaody',
        invalidCode: 'Tsy marina ny kaody',
        passwordChanged: 'Novana soa aman-tsara ny tenimiafina',
        errorOccurred: 'Hadisoana tamin\'ny fandefasana ny kaody',
        french: 'Frantsay',
        english: 'Anglisy',
        malagasy: 'Malagasy'
    }
};

const ForgotPassword = () => {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [resendDisabled, setResendDisabled] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [focusedField, setFocusedField] = useState(null);
    const inputRefs = useRef([]);
    const navigate = useNavigate();

    // Récupérer la langue depuis localStorage ou utiliser 'fr' par défaut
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

    const inputStyle = (fieldName) => ({
        width: '100%', 
        padding: '12px 14px', 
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
        letterSpacing: '0.5px',
    };

    const startCountdown = (seconds) => {
        setResendDisabled(true);
        setCountdown(seconds);
        const interval = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) { 
                    clearInterval(interval); 
                    setResendDisabled(false); 
                    return 0; 
                }
                return prev - 1;
            });
        }, 1000);
    };

    const handleSendCode = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await api.post('/Auth/forgot-password', { email });
            console.log('Réponse forgot-password:', response.data);
            
            if (response.data.success) {
                toast.success(t.codeSent);
                setStep(2);
                startCountdown(60);
            } else {
                toast.error(response.data.message || t.errorOccurred);
            }
        } catch (error) {
            console.error('Erreur forgot-password:', error);
            toast.error(error.response?.data?.message || t.errorOccurred);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        const codeString = code.join('');
        if (codeString.length !== 6) { 
            toast.error(t.enterCode); 
            return; 
        }
        setLoading(true);
        try {
            const response = await api.post('/Auth/verify-reset-code', { 
                email, 
                code: codeString 
            });
            console.log('Réponse verify-reset-code:', response.data);
            
            if (response.data.success) {
                toast.success(t.codeVerified);
                setStep(3);
            } else {
                toast.error(response.data.message || t.invalidCode);
            }
        } catch (error) {
            console.error('Erreur verify-code:', error);
            toast.error(error.response?.data?.message || t.invalidCode);
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) { 
            toast.error(t.passwordNoMatch); 
            return; 
        }
        if (newPassword.length < 6) { 
            toast.error(t.passwordMinLength); 
            return; 
        }
        setLoading(true);
        try {
            const response = await api.post('/Auth/reset-password', {
                email: email,
                code: code.join(''),
                newPassword: newPassword,
                confirmPassword: confirmPassword
            });
            console.log('Réponse reset-password:', response.data);
            
            if (response.data.success) {
                toast.success(t.passwordChanged);
                setTimeout(() => navigate('/login'), 2000);
            } else {
                toast.error(response.data.message || 'Erreur lors de la réinitialisation');
            }
        } catch (error) {
            console.error('Erreur reset-password:', error);
            toast.error(error.response?.data?.message || 'Erreur lors de la réinitialisation');
        } finally {
            setLoading(false);
        }
    };

    const handleResendCode = async () => {
        if (resendDisabled) return;
        setLoading(true);
        try {
            const response = await api.post('/Auth/forgot-password', { email });
            if (response.data.success) {
                toast.success(t.codeSent);
                setCode(['', '', '', '', '', '']);
                inputRefs.current[0]?.focus();
                startCountdown(60);
            } else {
                toast.error(response.data.message || t.errorOccurred);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || t.errorOccurred);
        } finally {
            setLoading(false);
        }
    };

    const handleCodeChange = (index, value) => {
        const digits = value.replace(/\D/g, '');
        
        if (digits.length > 1) {
            const newCode = [...code];
            let currentIndex = index;
            
            for (let i = 0; i < digits.length && currentIndex < 6; i++) {
                newCode[currentIndex] = digits[i];
                currentIndex++;
            }
            
            setCode(newCode);
            
            const lastFilledIndex = Math.min(currentIndex - 1, 5);
            const nextEmptyIndex = newCode.findIndex((val, idx) => idx > lastFilledIndex && val === '');
            
            if (nextEmptyIndex !== -1) {
                inputRefs.current[nextEmptyIndex]?.focus();
            } else if (lastFilledIndex < 5) {
                inputRefs.current[lastFilledIndex + 1]?.focus();
            } else {
                inputRefs.current[5]?.focus();
            }
            return;
        }

        const newCode = [...code];
        newCode[index] = digits.slice(0, 1);
        setCode(newCode);

        if (digits && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace') {
            if (code[index] === '' && index > 0) {
                const newCode = [...code];
                newCode[index - 1] = '';
                setCode(newCode);
                inputRefs.current[index - 1]?.focus();
            } else if (code[index] !== '') {
                const newCode = [...code];
                newCode[index] = '';
                setCode(newCode);
            }
            e.preventDefault();
        }

        if (e.key === 'Delete') {
            if (code[index] !== '') {
                const newCode = [...code];
                newCode[index] = '';
                setCode(newCode);
            }
            e.preventDefault();
        }

        if (e.key === 'ArrowLeft' && index > 0) {
            inputRefs.current[index - 1]?.focus();
            e.preventDefault();
        }
        if (e.key === 'ArrowRight' && index < 5) {
            inputRefs.current[index + 1]?.focus();
            e.preventDefault();
        }

        if (e.key === 'Enter') {
            const codeString = code.join('');
            if (codeString.length === 6) {
                handleVerifyCode(e);
            }
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData('text');
        const digits = pasteData.replace(/\D/g, '');
        
        if (digits.length === 0) return;
        
        const newCode = [...code];
        const startIndex = 0;
        
        for (let i = 0; i < Math.min(digits.length, 6 - startIndex); i++) {
            newCode[startIndex + i] = digits[i] || '';
        }
        
        setCode(newCode);
        
        const lastFilledIndex = Math.min(digits.length - 1, 5);
        const nextEmptyIndex = newCode.findIndex((val, idx) => idx > lastFilledIndex && val === '');
        
        if (nextEmptyIndex !== -1) {
            inputRefs.current[nextEmptyIndex]?.focus();
        } else if (lastFilledIndex < 5) {
            inputRefs.current[lastFilledIndex + 1]?.focus();
        }
    };

    const getCodeString = () => code.join('');

    const steps = [
        { num: 1, label: 'Email' },
        { num: 2, label: 'Code' },
        { num: 3, label: 'Mot de passe' },
    ];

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
                .emit-fp-card { 
                    animation: fadeInUp 0.55s cubic-bezier(0.4,0,0.2,1) both; 
                }
                .emit-fp-btn:hover:not(:disabled) { 
                    transform: translateY(-2px); 
                    box-shadow: 0 12px 28px rgba(13,27,75,0.4) !important; 
                }
                .code-input:focus { 
                    border-color: ${colors.secondary} !important; 
                    box-shadow: 0 0 0 3px rgba(137,196,225,0.2) !important; 
                }
                .emit-glow {
                    animation: pulseGlow 3s ease-in-out infinite;
                }
                .language-select option {
                    color: #0D1B4B;
                    background: #ffffff;
                    padding: 8px;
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
                <div className="emit-fp-card emit-glow" style={{
                    background: 'rgba(255,255,255,0.92)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    borderRadius: '24px',
                    padding: '40px 36px',
                    width: '100%',
                    maxWidth: '460px',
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
                            <FontAwesomeIcon 
                                icon={step === 3 ? faKey : (step === 2 ? faShieldAlt : faEnvelope)}
                                style={{ fontSize: '1.6rem', color: colors.secondary }} 
                            />
                        </div>
                        <h1 style={{ 
                            fontSize: '1.5rem', 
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
                            {step === 1 && t.subtitle1}
                            {step === 2 && t.subtitle2}
                            {step === 3 && t.subtitle3}
                        </p>
                    </div>

                    {/* Indicateur d'étapes */}
                    <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        gap: '8px', 
                        marginBottom: '28px' 
                    }}>
                        {steps.map((s, i) => (
                            <React.Fragment key={s.num}>
                                <div style={{
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                                }}>
                                    <div style={{
                                        width: '32px', height: '32px', borderRadius: '50%',
                                        background: step >= s.num ? colors.primary : colors.border,
                                        color: step >= s.num ? colors.white : colors.muted,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '0.8rem', fontWeight: '700', transition: 'all 0.3s',
                                        boxShadow: step === s.num ? `0 0 0 4px rgba(137,196,225,0.3)` : 'none',
                                    }}>
                                        {step > s.num ? <FontAwesomeIcon icon={faCheck} /> : s.num}
                                    </div>
                                    <span style={{ 
                                        fontSize: '0.65rem', 
                                        color: step >= s.num ? colors.primary : colors.muted, 
                                        fontWeight: '600' 
                                    }}>
                                        {s.label}
                                    </span>
                                </div>
                                {i < steps.length - 1 && (
                                    <div style={{
                                        height: '2px', 
                                        width: '40px', 
                                        borderRadius: '1px', 
                                        marginBottom: '18px',
                                        background: step > s.num ? colors.secondary : colors.border, 
                                        transition: 'all 0.3s',
                                    }} />
                                )}
                            </React.Fragment>
                        ))}
                    </div>

                    {/* Étape 1 — Email */}
                    {step === 1 && (
                        <form onSubmit={handleSendCode}>
                            <div style={{ marginBottom: '20px' }}>
                                <label style={labelStyle}>
                                    <FontAwesomeIcon icon={faEnvelope} style={{ marginRight: '6px', color: colors.secondary }} />
                                    {t.email}
                                </label>
                                <input 
                                    type="email" 
                                    value={email} 
                                    onChange={e => setEmail(e.target.value)} 
                                    required
                                    placeholder={t.emailPlaceholder}
                                    onFocus={() => setFocusedField('email')} 
                                    onBlur={() => setFocusedField(null)}
                                    style={inputStyle('email')} 
                                />
                            </div>
                            <button 
                                type="submit" 
                                disabled={loading} 
                                className="emit-fp-btn" 
                                style={{
                                    width: '100%', 
                                    padding: '14px',
                                    background: `linear-gradient(135deg, ${colors.primary}, ${colors.accent})`,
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
                                    <><FontAwesomeIcon icon={faSpinner} spin /> {t.sending}</>
                                ) : (
                                    <><FontAwesomeIcon icon={faPaperPlane} /> {t.sendCode}</>
                                )}
                            </button>
                        </form>
                    )}

                    {/* Étape 2 — Code */}
                    {step === 2 && (
                        <form onSubmit={handleVerifyCode}>
                            <div style={{ marginBottom: '16px' }}>
                                <label style={labelStyle}>{t.email}</label>
                                <input 
                                    type="email" 
                                    value={email} 
                                    disabled
                                    style={{ 
                                        ...inputStyle('emailDisabled'), 
                                        background: 'rgba(240,246,252,0.8)', 
                                        color: colors.muted,
                                        cursor: 'not-allowed',
                                        borderColor: colors.border,
                                    }} 
                                />
                            </div>
                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ 
                                    ...labelStyle, 
                                    textAlign: 'center', 
                                    display: 'block', 
                                    marginBottom: '16px' 
                                }}>
                                    {t.code}
                                </label>
                                <div 
                                    style={{ 
                                        display: 'flex', 
                                        gap: '10px', 
                                        justifyContent: 'center', 
                                        flexWrap: 'wrap',
                                        userSelect: 'none'
                                    }}
                                    onPaste={handlePaste}
                                >
                                    {[...Array(6)].map((_, index) => (
                                        <input
                                            key={index}
                                            ref={el => inputRefs.current[index] = el}
                                            type="text"
                                            maxLength={6}
                                            value={code[index] || ''}
                                            onChange={e => handleCodeChange(index, e.target.value)}
                                            onKeyDown={e => handleKeyDown(index, e)}
                                            onFocus={() => setFocusedField(`code-${index}`)}
                                            onBlur={() => setFocusedField(null)}
                                            className="code-input"
                                            style={{
                                                width: '52px',
                                                height: '60px',
                                                textAlign: 'center',
                                                fontSize: '1.6rem',
                                                fontWeight: '700',
                                                fontFamily: 'monospace',
                                                border: `2px solid ${code[index] ? colors.secondary : colors.border}`,
                                                borderRadius: '12px',
                                                outline: 'none',
                                                color: colors.primary,
                                                background: code[index] ? 'rgba(137,196,225,0.08)' : 'rgba(255,255,255,0.8)',
                                                transition: 'all 0.2s ease',
                                                boxShadow: code[index] ? '0 0 0 3px rgba(137,196,225,0.15)' : 'none',
                                                caretColor: colors.secondary,
                                            }}
                                            autoComplete="off"
                                            inputMode="numeric"
                                            pattern="[0-9]*"
                                        />
                                    ))}
                                </div>
                                <div style={{ 
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'center',
                                    marginTop: '12px',
                                    padding: '0 4px'
                                }}>
                                    <p style={{ 
                                        fontSize: '0.72rem', 
                                        color: colors.muted,
                                        margin: 0,
                                    }}>
                                        {t.codeLabel} : <span style={{ 
                                            fontFamily: 'monospace', 
                                            fontWeight: 'bold',
                                            color: getCodeString().length === 6 ? colors.primary : colors.muted
                                        }}>
                                            {getCodeString() || '••••••'}
                                        </span>
                                    </p>
                                    {countdown > 0 && (
                                        <p style={{ 
                                            fontSize: '0.78rem', 
                                            color: colors.danger,
                                            margin: 0,
                                            fontWeight: '500'
                                        }}>
                                            {t.resendIn} {countdown}s
                                        </p>
                                    )}
                                </div>
                            </div>
                            <button 
                                type="submit" 
                                disabled={loading || getCodeString().length !== 6} 
                                className="emit-fp-btn" 
                                style={{
                                    width: '100%', 
                                    padding: '14px',
                                    background: getCodeString().length === 6 
                                        ? `linear-gradient(135deg, ${colors.primary}, ${colors.accent})`
                                        : colors.border,
                                    color: getCodeString().length === 6 ? colors.white : colors.muted,
                                    border: 'none', 
                                    borderRadius: '12px',
                                    fontSize: '0.95rem', 
                                    fontWeight: '700', 
                                    cursor: (loading || getCodeString().length !== 6) ? 'not-allowed' : 'pointer',
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center', 
                                    gap: '10px',
                                    transition: 'all 0.3s ease', 
                                    opacity: loading ? 0.7 : 1,
                                    boxShadow: getCodeString().length === 6 
                                        ? '0 4px 16px rgba(13,27,75,0.3)'
                                        : 'none',
                                    marginBottom: '12px',
                                }}
                            >
                                {loading ? (
                                    <><FontAwesomeIcon icon={faSpinner} spin /> {t.verifying}</>
                                ) : (
                                    <><FontAwesomeIcon icon={faCheck} /> {t.verifyCode}</>
                                )}
                            </button>
                            <button 
                                type="button" 
                                onClick={handleResendCode} 
                                disabled={resendDisabled} 
                                style={{
                                    background: 'rgba(255,255,255,0.6)',
                                    border: `2px solid ${resendDisabled ? colors.border : colors.secondary}`,
                                    color: resendDisabled ? colors.muted : colors.primary, 
                                    cursor: resendDisabled ? 'not-allowed' : 'pointer',
                                    fontSize: '0.82rem', 
                                    width: '100%', 
                                    padding: '10px',
                                    borderRadius: '10px', 
                                    transition: 'all 0.3s ease', 
                                    fontWeight: '600',
                                }}
                                onMouseEnter={(e) => {
                                    if (!resendDisabled) {
                                        e.currentTarget.style.background = 'rgba(137,196,225,0.08)';
                                        e.currentTarget.style.borderColor = colors.secondary;
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!resendDisabled) {
                                        e.currentTarget.style.background = 'rgba(255,255,255,0.6)';
                                        e.currentTarget.style.borderColor = colors.secondary;
                                    }
                                }}
                            >
                                {resendDisabled ? `${t.resendIn} ${countdown}s` : t.resendCode}
                            </button>
                        </form>
                    )}

                    {/* Étape 3 — Nouveau mot de passe */}
                    {step === 3 && (
                        <form onSubmit={handleResetPassword}>
                            <div style={{ marginBottom: '16px' }}>
                                <label style={labelStyle}>
                                    <FontAwesomeIcon icon={faKey} style={{ marginRight: '6px', color: colors.secondary }} />
                                    {t.newPassword}
                                </label>
                                <input 
                                    type="password" 
                                    value={newPassword} 
                                    onChange={e => setNewPassword(e.target.value)}
                                    required 
                                    placeholder={t.passwordPlaceholder}
                                    onFocus={() => setFocusedField('newPass')} 
                                    onBlur={() => setFocusedField(null)}
                                    style={inputStyle('newPass')} 
                                />
                            </div>
                            <div style={{ marginBottom: '24px' }}>
                                <label style={labelStyle}>
                                    <FontAwesomeIcon icon={faShieldAlt} style={{ marginRight: '6px', color: colors.secondary }} />
                                    {t.confirmPassword}
                                </label>
                                <input 
                                    type="password" 
                                    value={confirmPassword} 
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    required 
                                    placeholder={t.passwordPlaceholder}
                                    onFocus={() => setFocusedField('confPass')} 
                                    onBlur={() => setFocusedField(null)}
                                    style={inputStyle('confPass')} 
                                />
                                {confirmPassword && (
                                    <p style={{
                                        fontSize: '0.72rem', 
                                        marginTop: '6px',
                                        color: newPassword === confirmPassword ? colors.success : colors.danger,
                                        fontWeight: '500',
                                    }}>
                                        {newPassword === confirmPassword 
                                            ? t.passwordMatch
                                            : t.passwordNoMatch
                                        }
                                    </p>
                                )}
                            </div>
                            <button 
                                type="submit" 
                                disabled={loading} 
                                className="emit-fp-btn" 
                                style={{
                                    width: '100%', 
                                    padding: '14px',
                                    background: `linear-gradient(135deg, ${colors.primary}, ${colors.accent})`,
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
                    )}

                    {/* Retour */}
                    <Link to="/login" style={{
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        gap: '8px',
                        marginTop: '20px', 
                        color: colors.muted, 
                        textDecoration: 'none', 
                        fontSize: '0.82rem',
                        transition: 'all 0.2s ease',
                        fontWeight: '500',
                        padding: '8px',
                        borderRadius: '8px',
                    }}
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

export default ForgotPassword;