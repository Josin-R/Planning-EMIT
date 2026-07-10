// pages/Home/Accueil.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faCalendarAlt, faChalkboardTeacher, faBuilding, 
    faArrowRight, faUserGraduate, faSignInAlt,
    faGraduationCap, faEnvelope, faPhone, faMapMarkerAlt,
    faExternalLinkAlt
} from '@fortawesome/free-solid-svg-icons';
import { 
    faLinkedin, faTwitter, faFacebook, faInstagram 
} from '@fortawesome/free-brands-svg-icons';
import authService from '../../services/authService';
import logo from '../../assets/images/logo-emit.png';
import bgImage from '../../assets/images/emit_accueil.png';

const Accueil = () => {
    const [hoveredCard, setHoveredCard] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [isImageHovered, setIsImageHovered] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const authenticated = authService.isAuthenticated();
        const role = authService.getRole();
        setIsAuthenticated(authenticated);
        setUserRole(role);
    }, []);

    const handleNavigation = (cardId) => {
        if (cardId === 'etudiant') {
            navigate('/etudiant/edt');
        } else if (cardId === 'enseignant') {
            if (isAuthenticated && userRole === 'enseignant') {
                navigate('/enseignant');
            } else {
                // ← PASSER LE RÔLE ENSEIGNANT DANS L'ÉTAT
                navigate('/login', { state: { role: 'enseignant' } });
            }
        } else if (cardId === 'scolarite') {
            if (isAuthenticated && userRole === 'scolarite') {
                navigate('/scolarite');
            } else {
                navigate('/login', { state: { role: 'scolarite' } });
            }
        }
    };

    const styles = {
        container: {
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #f5f7fa 0%, #e9ecef 100%)',
            position: 'relative'
        },
        heroSection: {
            position: 'relative',
            padding: '60px 20px 40px',
            textAlign: 'center',
            color: 'white',
            minHeight: '420px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden'
        },
        heroBackground: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 0,
            backgroundImage: `url(${bgImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            filter: 'blur(2px) brightness(0.8) saturate(1.1)',
            transform: 'scale(1.03)',
            transition: 'filter 0.6s ease, transform 0.6s ease'
        },
        heroBackgroundHover: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 0,
            backgroundImage: `url(${bgImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            filter: 'blur(1px) brightness(0.75) saturate(1.15)',
            transform: 'scale(1.02)',
            transition: 'filter 0.6s ease, transform 0.6s ease'
        },
        heroOverlay: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 1,
            background: 'linear-gradient(135deg, rgba(10,37,64,0.20) 0%, rgba(26,58,92,0.10) 100%)'
        },
        heroContent: {
            position: 'relative',
            zIndex: 2,
            maxWidth: '900px',
            margin: '0 auto'
        },
        logoContainer: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: '15px'
        },
        logoWrapper: {
            position: 'relative',
            display: 'inline-block',
            marginBottom: '8px'
        },
        logoImage: {
            width: '140px',
            height: '140px',
            borderRadius: '50%',
            objectFit: 'cover',
            objectPosition: 'center',
            border: '4px solid #6BA9E6',
            boxShadow: '0 8px 40px rgba(0,0,0,0.4)',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease'
        },
        logoGlow: {
            position: 'absolute',
            top: '-8px',
            left: '-8px',
            right: '-8px',
            bottom: '-8px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(107,169,230,0.2) 0%, transparent 70%)',
            zIndex: -1,
            animation: 'pulseGlow 3s ease-in-out infinite'
        },
        // ─── TEXTE EMIT EN BLANC ───────────────────────────────────────
        logoText: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0px'
        },
        logoEmit: {
            fontSize: '2.8rem',
            fontWeight: '800',
            color: '#ffffff',  // ← BLANC
            letterSpacing: '10px',
            textShadow: '0 2px 10px rgba(0,0,0,0.3)',
            lineHeight: '1.1'
        },
        logoSubtitle: {
            fontSize: '0.8rem',
            color: '#ffffff',
            letterSpacing: '3px',
            textShadow: '0 2px 8px rgba(0,0,0,0.3)',
            fontWeight: '500',
            marginTop: '2px'
        },
        heroTitle: {
            fontSize: '2rem',
            marginTop: '12px',
            marginBottom: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '15px',
            color: '#ffffff',
            textShadow: '0 2px 10px rgba(0,0,0,0.4)',
            fontWeight: '700'
        },
        heroSubtitle: {
            fontSize: '0.95rem',
            color: '#e8f0f8',
            marginBottom: '10px',
            textShadow: '0 2px 8px rgba(0,0,0,0.4)'
        },
        heroText: {
            fontSize: '0.85rem',
            color: '#c8dce8',
            maxWidth: '600px',
            margin: '0 auto',
            textShadow: '0 2px 8px rgba(0,0,0,0.4)'
        },
        cardsContainer: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '30px',
            maxWidth: '1200px',
            margin: '-30px auto 0',
            padding: '20px',
            position: 'relative',
            zIndex: 1
        },
        card: {
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(10px)',
            borderRadius: '20px',
            padding: '35px 30px 30px',
            textAlign: 'center',
            transition: 'all 0.3s ease',
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            border: '1px solid rgba(255,255,255,0.2)',
            position: 'relative',
            overflow: 'hidden'
        },
        cardIconWrapper: {
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(107,169,230,0.1) 0%, rgba(107,169,230,0.05) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            color: '#6BA9E6',
            marginBottom: '5px',
            border: '2px solid rgba(107,169,230,0.15)',
            transition: 'all 0.3s ease'
        },
        cardIcon: {
            fontSize: '2.5rem',
            color: '#6BA9E6'
        },
        cardTitle: {
            fontSize: '1.3rem',
            color: '#1a3a5c',
            margin: 0,
            fontWeight: '700'
        },
        cardText: {
            fontSize: '0.95rem',
            color: '#718096',
            lineHeight: '1.6',
            margin: 0
        },
        cardLink: {
            color: '#6BA9E6',
            fontWeight: '600',
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '8px',
            padding: '10px 20px',
            borderRadius: '25px',
            background: 'rgba(107,169,230,0.08)',
            transition: 'all 0.3s ease'
        },
        connectedBadge: {
            background: '#48bb78',
            color: 'white',
            fontSize: '0.7rem',
            padding: '4px 14px',
            borderRadius: '20px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            marginTop: '5px'
        },
        featuresSection: {
            maxWidth: '1200px',
            margin: '60px auto',
            padding: '0 20px'
        },
        featuresTitle: {
            textAlign: 'center',
            fontSize: '1.8rem',
            color: '#1a3a5c',
            marginBottom: '40px'
        },
        featuresGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '30px'
        },
        featureCard: {
            textAlign: 'center',
            padding: '30px',
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            transition: 'all 0.3s ease'
        },
        featureIcon: {
            fontSize: '2.8rem',
            color: '#6BA9E6',
            marginBottom: '15px'
        },
        featureTitle: {
            fontSize: '1.2rem',
            color: '#1a3a5c',
            marginBottom: '10px',
            fontWeight: '600'
        },
        featureText: {
            fontSize: '0.9rem',
            color: '#718096',
            lineHeight: '1.5'
        },
        footer: {
            background: 'linear-gradient(135deg, #0a2540 0%, #1a3a5c 100%)',
            color: 'white',
            padding: '50px 20px 30px',
            marginTop: '60px',
            borderTop: '3px solid #6BA9E6'
        },
        footerContainer: {
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '40px',
            padding: '0 20px'
        },
        footerSection: {
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
        },
        footerLogo: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '5px'
        },
        footerLogoText: {
            fontSize: '2rem',
            fontWeight: '800',
            color: '#6BA9E6',  // ← Conservé en #6BA9E6
            letterSpacing: '6px'
        },
        footerLogoSub: {
            fontSize: '0.7rem',
            color: '#a8c8e8',
            letterSpacing: '2px',
            textTransform: 'uppercase'
        },
        footerDescription: {
            fontSize: '0.9rem',
            color: '#c8dce8',
            lineHeight: '1.6',
            marginTop: '5px'
        },
        footerTitle: {
            fontSize: '1rem',
            fontWeight: '700',
            color: '#6BA9E6',
            marginBottom: '5px',
            letterSpacing: '1px',
            textTransform: 'uppercase'
        },
        footerLink: {
            color: '#a8c8e8',
            textDecoration: 'none',
            fontSize: '0.9rem',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        },
        footerContactItem: {
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#a8c8e8',
            fontSize: '0.9rem',
            textDecoration: 'none',
            transition: 'all 0.3s ease'
        },
        footerContactIcon: {
            color: '#6BA9E6',
            width: '20px',
            textAlign: 'center'
        },
        footerSocial: {
            display: 'flex',
            gap: '15px',
            marginTop: '5px',
            flexWrap: 'wrap'
        },
        footerSocialLink: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'rgba(107,169,230,0.1)',
            color: '#6BA9E6',
            border: '1px solid rgba(107,169,230,0.2)',
            transition: 'all 0.3s ease',
            textDecoration: 'none',
            fontSize: '1.1rem'
        },
        footerCta: {
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            color: '#6BA9E6',
            fontWeight: '600',
            fontSize: '0.9rem',
            textDecoration: 'none',
            padding: '8px 0',
            transition: 'all 0.3s ease'
        },
        footerBottom: {
            maxWidth: '1200px',
            margin: '30px auto 0',
            padding: '20px 20px 0',
            borderTop: '1px solid rgba(168,200,232,0.15)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '15px'
        },
        footerBottomText: {
            fontSize: '0.75rem',
            color: '#8a9baa',
            margin: 0
        },
        footerBottomLinks: {
            display: 'flex',
            gap: '20px',
            flexWrap: 'wrap'
        },
        footerBottomLink: {
            color: '#8a9baa',
            textDecoration: 'none',
            fontSize: '0.75rem',
            transition: 'color 0.3s ease'
        }
    };

    const cards = [
        {
            id: 'etudiant',
            icon: faGraduationCap,
            title: 'Emploi du temps',
            text: 'Consultez votre emploi du temps par groupe',
            linkText: 'Voir l\'emploi du temps'
        },
        {
            id: 'enseignant',
            icon: faChalkboardTeacher,
            title: 'Espace Enseignant',
            text: 'Gérez vos disponibilités et votre emploi du temps',
            linkText: userRole === 'enseignant' && isAuthenticated ? 'Accéder à mon espace' : 'Se connecter'
        },
        {
            id: 'scolarite',
            icon: faBuilding,
            title: 'Espace Scolarité',
            text: 'Administration des emplois du temps',
            linkText: userRole === 'scolarite' && isAuthenticated ? 'Accéder à mon espace' : 'Se connecter'
        }
    ];

    const features = [
        {
            icon: faCalendarAlt,
            title: 'Planification intelligente',
            text: 'Gérez facilement les emplois du temps par groupe, salle et enseignant'
        },
        {
            icon: faChalkboardTeacher,
            title: 'Gestion des enseignants',
            text: 'Suivez les disponibilités et les cours de chaque enseignant'
        },
        {
            icon: faUserGraduate,
            title: 'Accès étudiant',
            text: 'Consultez votre emploi du temps en temps réel'
        }
    ];

    return (
        <div style={styles.container}>
            <style>
                {`
                    @keyframes fadeInUp {
                        from { opacity: 0; transform: translateY(30px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    @keyframes fadeIn {
                        from { opacity: 0; }
                        to { opacity: 1; }
                    }
                    @keyframes scaleIn {
                        from { transform: scale(1.03); }
                        to { transform: scale(1); }
                    }
                    @keyframes pulseGlow {
                        0%, 100% { opacity: 0.6; transform: scale(1); }
                        50% { opacity: 1; transform: scale(1.15); }
                    }
                    @keyframes float {
                        0%, 100% { transform: translateY(0px); }
                        50% { transform: translateY(-8px); }
                    }
                    .card-hover:hover {
                        transform: translateY(-10px) !important;
                        box-shadow: 0 20px 40px -10px rgba(0,0,0,0.2) !important;
                    }
                    .card-hover:hover .card-icon-wrapper {
                        background: linear-gradient(135deg, rgba(107,169,230,0.2) 0%, rgba(107,169,230,0.1) 100%) !important;
                        transform: scale(1.08);
                        border-color: rgba(107,169,230,0.3) !important;
                    }
                    .card-hover:hover .card-link {
                        background: rgba(107,169,230,0.15) !important;
                        transform: translateX(8px);
                    }
                    .card-hover:hover .logo-image {
                        transform: scale(1.05);
                        box-shadow: 0 12px 50px rgba(0,0,0,0.5);
                    }
                    .feature-card-hover:hover {
                        transform: translateY(-5px);
                        box-shadow: 0 10px 20px -5px rgba(0,0,0,0.1);
                    }
                    .hero-animation {
                        animation: fadeIn 1s ease-out;
                    }
                    .hero-background {
                        animation: scaleIn 3s ease-out;
                    }
                    .footer-link:hover {
                        color: #ffffff !important;
                        transform: translateX(5px);
                    }
                    .footer-contact-link:hover {
                        color: #ffffff !important;
                    }
                    .footer-social-link:hover {
                        background: rgba(107,169,230,0.2) !important;
                        transform: translateY(-3px);
                        box-shadow: 0 4px 15px rgba(107,169,230,0.3);
                    }
                    .footer-cta:hover {
                        transform: translateX(5px);
                        color: #ffffff !important;
                    }
                    .footer-bottom-link:hover {
                        color: #6BA9E6 !important;
                    }
                    .logo-float {
                        animation: float 4s ease-in-out infinite;
                    }
                `}
            </style>

            {/* ─── HERO SECTION ────────────────────────────────────────────── */}
            <div 
                style={styles.heroSection}
                className="hero-animation"
                onMouseEnter={() => setIsImageHovered(true)}
                onMouseLeave={() => setIsImageHovered(false)}
            >
                <div 
                    style={isImageHovered ? styles.heroBackgroundHover : styles.heroBackground}
                    className="hero-background"
                />
                <div style={styles.heroOverlay} />
                
                <div style={styles.heroContent}>
                    <div style={styles.logoContainer}>
                        <div style={styles.logoWrapper} className="logo-float">
                            <div style={styles.logoGlow} />
                            <img 
                                src={logo} 
                                alt="EMIT Logo" 
                                style={styles.logoImage} 
                                className="logo-image"
                            />
                        </div>
                        <div style={styles.logoText}>
                            <span style={styles.logoEmit}>E.M.I.T</span>
                            <span style={styles.logoSubtitle}>
                                ÉCOLE DE MANAGEMENT ET D'INNOVATION TECHNOLOGIQUE
                            </span>
                        </div>
                    </div>
                    <h1 style={styles.heroTitle}>Bienvenue à l'EMIT</h1>
                    <p style={styles.heroSubtitle}>
                        Plateforme de gestion des emplois du temps
                    </p>
                    <p style={styles.heroText}>
                        Pour étudiants, enseignants et administration
                    </p>
                </div>
            </div>

            {/* ─── CARTES ────────────────────────────────────────────────────── */}
            <div style={styles.cardsContainer}>
                {cards.map((card, index) => (
                    <div
                        key={card.id}
                        style={{
                            ...styles.card,
                            animation: `fadeInUp 0.6s ease-out ${index * 0.1}s both`,
                            ...(hoveredCard === card.id && { 
                                transform: 'translateY(-10px)', 
                                boxShadow: '0 20px 40px -10px rgba(0,0,0,0.2)' 
                            })
                        }}
                        className="card-hover"
                        onMouseEnter={() => setHoveredCard(card.id)}
                        onMouseLeave={() => setHoveredCard(null)}
                        onClick={() => handleNavigation(card.id)}
                    >
                        <div className="card-icon-wrapper" style={styles.cardIconWrapper}>
                            <FontAwesomeIcon icon={card.icon} style={styles.cardIcon} />
                        </div>
                        <h3 style={styles.cardTitle}>{card.title}</h3>
                        <p style={styles.cardText}>{card.text}</p>
                        <span className="card-link" style={styles.cardLink}>
                            {card.linkText} <FontAwesomeIcon icon={faArrowRight} />
                        </span>
                        {card.id !== 'etudiant' && isAuthenticated && (
                            (card.id === 'enseignant' && userRole === 'enseignant') ||
                            (card.id === 'scolarite' && userRole === 'scolarite')
                        ) && (
                            <span style={styles.connectedBadge}>
                                <FontAwesomeIcon icon={faSignInAlt} size="xs" /> Connecté
                            </span>
                        )}
                    </div>
                ))}
            </div>

            {/* ─── FONCTIONNALITÉS ──────────────────────────────────────────── */}
            <div style={styles.featuresSection}>
                <h2 style={styles.featuresTitle}>Fonctionnalités</h2>
                <div style={styles.featuresGrid}>
                    {features.map((feature, index) => (
                        <div 
                            key={index}
                            style={styles.featureCard}
                            className="feature-card-hover"
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-5px)';
                                e.currentTarget.style.boxShadow = '0 10px 20px -5px rgba(0,0,0,0.1)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)';
                            }}
                        >
                            <FontAwesomeIcon icon={feature.icon} style={styles.featureIcon} />
                            <h3 style={styles.featureTitle}>{feature.title}</h3>
                            <p style={styles.featureText}>{feature.text}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* ─── FOOTER ────────────────────────────────────────────────────── */}
            <footer style={styles.footer}>
                <div style={styles.footerContainer}>
                    {/* Section 1: Logo & Description */}
                    <div style={styles.footerSection}>
                        <div style={styles.footerLogo}>
                            <span style={styles.footerLogoText}>E.M.I.T</span>
                            <span style={styles.footerLogoSub}>
                                ÉCOLE DE MANAGEMENT ET D'INNOVATION TECHNOLOGIQUE
                            </span>
                        </div>
                        <p style={styles.footerDescription}>
                            Formation d'excellence en management et innovation technologique. 
                            Rejoignez notre communauté de leaders et innovateurs.
                        </p>
                        <div style={styles.footerSocial}>
                            <a 
                                href="https://www.linkedin.com/company/emit-mg" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={styles.footerSocialLink}
                                className="footer-social-link"
                            >
                                <FontAwesomeIcon icon={faLinkedin} />
                            </a>
                            <a 
                                href="https://twitter.com/emit_mg" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={styles.footerSocialLink}
                                className="footer-social-link"
                            >
                                <FontAwesomeIcon icon={faTwitter} />
                            </a>
                            <a 
                                href="https://web.facebook.com/emitfianarantsoa?locale=fr_FR" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={styles.footerSocialLink}
                                className="footer-social-link"
                            >
                                <FontAwesomeIcon icon={faFacebook} />
                            </a>
                            <a 
                                href="https://www.instagram.com/emit.mg" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={styles.footerSocialLink}
                                className="footer-social-link"
                            >
                                <FontAwesomeIcon icon={faInstagram} />
                            </a>
                        </div>
                    </div>

                    {/* Section 2: Navigation */}
                    <div style={styles.footerSection}>
                        <h3 style={styles.footerTitle}>Navigation</h3>
                        <a href="/etudiant/edt" style={styles.footerLink} className="footer-link">
                            <FontAwesomeIcon icon={faArrowRight} size="xs" /> Voir Emploi du Temps
                        </a>
                        <a href="/enseignant" style={styles.footerLink} className="footer-link">
                            <FontAwesomeIcon icon={faArrowRight} size="xs" /> Espace Enseignant
                        </a>
                        <a href="/scolarite" style={styles.footerLink} className="footer-link">
                            <FontAwesomeIcon icon={faArrowRight} size="xs" /> Espace Scolarité
                        </a>
                    </div>

                    {/* Section 3: Contact */}
                    <div style={styles.footerSection}>
                        <h3 style={styles.footerTitle}>Contact</h3>
                        <a href="mailto:renseignement@emit.mg" style={styles.footerContactItem} className="footer-contact-link">
                            <FontAwesomeIcon icon={faEnvelope} style={styles.footerContactIcon} />
                            renseignement@emit.mg
                        </a>
                        <a href="tel:+261337047000" style={styles.footerContactItem} className="footer-contact-link">
                            <FontAwesomeIcon icon={faPhone} style={styles.footerContactIcon} />
                            +261 33 70 470 00
                        </a>
                        <div style={styles.footerContactItem}>
                            <FontAwesomeIcon icon={faMapMarkerAlt} style={styles.footerContactIcon} />
                            Fianarantsoa, Madagascar
                        </div>
                    </div>

                    {/* Section 4: Rejoignez-nous */}
                    <div style={styles.footerSection}>
                        <h3 style={styles.footerTitle}>Rejoignez-nous</h3>
                        <p style={styles.footerDescription}>
                            Découvrez nos formations et commencez votre parcours vers l'excellence.
                        </p>
                        <a href="https://www.emit.mg/" target="_blank" rel="noopener noreferrer" style={styles.footerCta} className="footer-cta">
                            Nos formations <FontAwesomeIcon icon={faExternalLinkAlt} size="xs" />
                        </a>
                    </div>
                </div>

                {/* Footer Bottom */}
                <div style={styles.footerBottom}>
                    <p style={styles.footerBottomText}>
                        © 2026 École de Management et d'Innovation Technologique. Tous droits réservés.
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default Accueil;